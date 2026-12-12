from rest_framework import serializers

from .models import Company


class CompanySerializer(serializers.ModelSerializer):
    open_jobs_count = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = [
            "id",
            "name",
            "slug",
            "tagline",
            "description",
            "industry",
            "size",
            "location",
            "website",
            "logo_color",
            "logo_initials",
            "founded_year",
            "is_verified",
            "is_featured",
            "open_jobs_count",
            "created_at",
        ]
        read_only_fields = ["id", "slug", "is_verified", "is_featured", "created_at"]

    def get_open_jobs_count(self, obj):
        return obj.jobs.filter(status="active").count()
