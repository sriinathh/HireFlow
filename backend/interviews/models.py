from django.conf import settings
from django.db import models


class Interview(models.Model):
    TYPE_CHOICES = (
        ("Video", "Video"),
        ("Phone", "Phone"),
        ("On-site", "On-site"),
        ("Technical", "Technical"),
    )
    STATUS_CHOICES = (
        ("Scheduled", "Scheduled"),
        ("Completed", "Completed"),
        ("Cancelled", "Cancelled"),
        ("Rescheduled", "Rescheduled"),
    )

    application = models.ForeignKey(
        "applications.Application",
        on_delete=models.CASCADE,
        related_name="interviews",
    )
    scheduled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="scheduled_interviews",
    )
    scheduled_at = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField(default=45)
    interview_type = models.CharField(max_length=24, choices=TYPE_CHOICES, default="Video")
    meeting_link = models.URLField(blank=True, default="")
    location = models.CharField(max_length=200, blank=True, default="HireFlow Video Room")
    notes = models.TextField(blank=True, default="")
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="Scheduled")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["scheduled_at"]

    def __str__(self):
        return f"Interview for {self.application} at {self.scheduled_at}"
