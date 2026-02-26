from django.conf import settings
from django.db import models


class Topic(models.Model):
    title = models.CharField(max_length=160, unique=True)
    slug = models.SlugField(max_length=180)
    content = models.TextField(blank=True)
    parent = models.ForeignKey("self", on_delete=models.CASCADE, null=True, blank=True, related_name="children")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="topics"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["created_at"]
        unique_together = ("slug", "parent")

    def __str__(self):
        return self.title
