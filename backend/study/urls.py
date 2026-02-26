from django.urls import path

from .views import (
    SubtopicCreateView,
    TopicDetailView,
    TopicListCreateView,
    login_view,
    logout_view,
)

urlpatterns = [
    path("auth/login/", login_view, name="login"),
    path("auth/logout/", logout_view, name="logout"),
    path("topics/", TopicListCreateView.as_view(), name="topics-list-create"),
    path("topics/<int:pk>/", TopicDetailView.as_view(), name="topics-detail"),
    path("topics/<int:parent_id>/subtopics/", SubtopicCreateView.as_view(), name="subtopics-create"),
]
