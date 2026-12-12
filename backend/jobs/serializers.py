from rest_framework import serializers

from companies.serializers import CompanySerializer
from .models import Job, SavedJob


class JobSerializer(serializers.ModelSerializer):
    company_detail = CompanySerializer(source="company", read_only=True)
    company_name = serializers.CharField(source="company.name", read_only=True)
    applicants_count = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()
    has_applied = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            "id",
            "title",
            "company",
            "company_name",
            "company_detail",
            "recruiter",
            "category",
            "location",
            "work_mode",
            "employment_type",
            "experience_level",
            "salary_min",
            "salary_max",
            "salary_currency",
            "description",
            "responsibilities",
            "qualifications",
            "skills",
            "benefits",
            "deadline",
            "status",
            "is_trending",
            "views_count",
            "applicants_count",
            "is_saved",
            "has_applied",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "recruiter", "views_count", "created_at", "updated_at"]

    def get_applicants_count(self, obj):
        return obj.applications.count()

    def get_is_saved(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return SavedJob.objects.filter(user=request.user, job=obj).exists()
        return False

    def get_has_applied(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.applications.filter(candidate=request.user).exists()
        return False


class SavedJobSerializer(serializers.ModelSerializer):
    job_detail = JobSerializer(source="job", read_only=True)

    class Meta:
        model = SavedJob
        fields = ["id", "job", "job_detail", "created_at"]
