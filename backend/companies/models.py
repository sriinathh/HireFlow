from django.conf import settings
from django.db import models


class Company(models.Model):
    name = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True)
    tagline = models.CharField(max_length=240, blank=True, default="")
    description = models.TextField(blank=True, default="")
    industry = models.CharField(max_length=120, default="Technology")
    size = models.CharField(max_length=64, default="51-200 employees")
    location = models.CharField(max_length=160, default="San Francisco, CA")
    website = models.URLField(blank=True, default="")
    logo_color = models.CharField(max_length=32, default="#6366f1")
    logo_initials = models.CharField(max_length=8, default="HF")
    founded_year = models.PositiveIntegerField(default=2020)
    is_verified = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="companies",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_featured", "name"]

    def __str__(self):
        return self.name
