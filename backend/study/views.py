from django.contrib.auth import authenticate
from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Topic
from .permissions import ReadOnlyOrAuthenticatedWrite
from .serializers import TopicTreeSerializer, TopicWriteSerializer


def build_unique_slug(title, parent=None, exclude_pk=None):
    base_slug = slugify(title) or "topico"
    slug = base_slug
    counter = 1
    queryset = Topic.objects.filter(parent=parent, slug=slug)
    if exclude_pk:
        queryset = queryset.exclude(pk=exclude_pk)
    while queryset.exists():
        counter += 1
        slug = f"{base_slug}-{counter}"
        queryset = Topic.objects.filter(parent=parent, slug=slug)
        if exclude_pk:
            queryset = queryset.exclude(pk=exclude_pk)
    return slug


class TopicListCreateView(APIView):
    permission_classes = [ReadOnlyOrAuthenticatedWrite]

    def get(self, request):
        roots = Topic.objects.filter(parent__isnull=True).prefetch_related("children__children")
        return Response(TopicTreeSerializer(roots, many=True).data)

    def post(self, request):
        data = request.data.copy()
        data["parent"] = None
        data["slug"] = build_unique_slug(data.get("title", ""), parent=None)
        serializer = TopicWriteSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        topic = serializer.save(created_by=request.user)
        return Response(TopicTreeSerializer(topic).data, status=status.HTTP_201_CREATED)


class TopicDetailView(APIView):
    permission_classes = [ReadOnlyOrAuthenticatedWrite]

    def get_object(self, pk):
        return get_object_or_404(Topic, pk=pk)

    def get(self, request, pk):
        return Response(TopicTreeSerializer(self.get_object(pk)).data)

    def put(self, request, pk):
        topic = self.get_object(pk)
        data = request.data.copy()
        if "title" in data:
            data["slug"] = build_unique_slug(data["title"], parent=topic.parent, exclude_pk=topic.pk)
        serializer = TopicWriteSerializer(topic, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        topic = serializer.save()
        return Response(TopicTreeSerializer(topic).data)

    def delete(self, request, pk):
        topic = self.get_object(pk)
        topic.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class SubtopicCreateView(APIView):
    permission_classes = [ReadOnlyOrAuthenticatedWrite]

    def post(self, request, parent_id):
        parent = get_object_or_404(Topic, pk=parent_id)
        data = request.data.copy()
        data["parent"] = parent.id
        data["slug"] = build_unique_slug(data.get("title", ""), parent=parent)
        serializer = TopicWriteSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        topic = serializer.save(created_by=request.user)
        return Response(TopicTreeSerializer(topic).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")
    user = authenticate(username=username, password=password)
    if not user:
        return Response({"detail": "Credenciais inválidas."}, status=status.HTTP_401_UNAUTHORIZED)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "username": user.username})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_view(request):
    Token.objects.filter(user=request.user).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
