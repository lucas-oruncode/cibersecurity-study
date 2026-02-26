from rest_framework import serializers

from .models import Topic


class TopicTreeSerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()
    parent_id = serializers.IntegerField(source="parent.id", allow_null=True, read_only=True)

    class Meta:
        model = Topic
        fields = ["id", "title", "slug", "content", "parent_id", "created_at", "updated_at", "children"]

    def get_children(self, obj):
        return TopicTreeSerializer(obj.children.all(), many=True).data


class TopicWriteSerializer(serializers.ModelSerializer):
    def validate_title(self, value):
        normalized = value.strip()
        if not normalized:
            raise serializers.ValidationError("O titulo e obrigatorio.")

        queryset = Topic.objects.filter(title__iexact=normalized)
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError("Ja existe um topico/subtopico com este nome.")

        return normalized

    class Meta:
        model = Topic
        fields = ["id", "title", "slug", "content", "parent"]
