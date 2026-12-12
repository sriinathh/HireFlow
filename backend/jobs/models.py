from django.conf import settings
from django.db import models


class Job(models.Model):
    WORK_MODE_CHOICES = (
        ("Remote", "Remote"),
        ("Hybrid", "Hybrid"),
        ("On-site", "On-site"),
    )
    EMPLOYMENT_TYPE_CHOICES = (
        ("Full-time", "Full-time"),
        ("Part-time", "Part-time"),
        ("Contract", "Contract"),
        ("Internship", "Internship"),
    )
    EXPERIENCE_CHOICES = (
        ("Entry", "Entry"),
        ("Mid", "Mid"),
        ("Senior", "Senior"),
        ("Lead", "Lead"),
        ("Executive", "Executive"),
    )
    STATUS_CHOICES = (
        ("pending", "Pending Approval"),
        ("active", "Active"),
        ("paused", "Paused"),
        ("closed", "Closed"),
        ("rejected", "Rejected"),
    )

    title = models.CharField(max_length=200)
    company = models.ForeignKey("companies.Company", on_delete=models.CASCADE, related_name="jobs")
    recruiter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="posted_jobs",
    )
    category = models.CharField(max_length=100, default="Engineering")
    location = models.CharField(max_length=160, default="Remote")
    work_mode = models.CharField(max_length=20, choices=WORK_MODE_CHOICES, default="Remote")
    employment_type = models.CharField(max_length=20, choices=EMPLOYMENT_TYPE_CHOICES, default="Full-time")
    experience_level = models.CharField(max_length=20, choices=EXPERIENCE_CHOICES, default="Senior")
    salary_min = models.PositiveIntegerField(default=100000)
    salary_max = models.PositiveIntegerField(default=150000)
    salary_currency = models.CharField(max_length=10, default="USD")
    description = models.TextField()
    responsibilities = models.JSONField(default=list, blank=True)
    qualifications = models.JSONField(default=list, blank=True)
    skills = models.JSONField(default=list, blank=True)
    benefits = models.JSONField(default=list, blank=True)
    deadline = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    is_trending = models.BooleanField(default=False)
    views_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_trending", "-created_at"]

    def __str__(self):
        return f"{self.title} @ {self.company.name}"


class SavedJob(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_jobs")
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="saved_by")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "job")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.email} saved {self.job.title}"
