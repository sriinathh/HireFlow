from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = (
        ("candidate", "Candidate"),
        ("recruiter", "Recruiter"),
        ("admin", "Admin"),
    )

    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="candidate")
    phone = models.CharField(max_length=32, blank=True, default="")
    avatar_color = models.CharField(max_length=32, default="#6366f1")
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return f"{self.email} ({self.role})"


class CandidateProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="candidate_profile")
    headline = models.CharField(max_length=200, blank=True, default="")
    bio = models.TextField(blank=True, default="")
    location = models.CharField(max_length=120, blank=True, default="")
    experience_years = models.PositiveIntegerField(default=0)
    expected_salary = models.PositiveIntegerField(default=0)
    open_to_work = models.BooleanField(default=True)
    skills = models.JSONField(default=list, blank=True)
    experience = models.JSONField(default=list, blank=True)
    education = models.JSONField(default=list, blank=True)
    certifications = models.JSONField(default=list, blank=True)
    portfolio_url = models.URLField(blank=True, default="")
    github_url = models.URLField(blank=True, default="")
    linkedin_url = models.URLField(blank=True, default="")
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def profile_completion(self) -> int:
        checks = [
            bool(self.user.first_name and self.user.last_name),
            bool(self.headline),
            bool(self.bio),
            bool(self.location),
            len(self.skills) >= 3,
            len(self.experience) >= 1,
            len(self.education) >= 1,
            bool(self.portfolio_url or self.github_url or self.linkedin_url),
            self.user.resumes.exists(),
        ]
        completed = sum(1 for c in checks if c)
        return round((completed / len(checks)) * 100)

    def __str__(self):
        return f"CandidateProfile({self.user.email})"


class RecruiterProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="recruiter_profile")
    company = models.ForeignKey(
        "companies.Company",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="recruiters",
    )
    title = models.CharField(max_length=120, blank=True, default="Talent Acquisition Lead")
    department = models.CharField(max_length=120, blank=True, default="People & Talent")
    bio = models.TextField(blank=True, default="")
    verified = models.BooleanField(default=True)

    def __str__(self):
        return f"RecruiterProfile({self.user.email})"
