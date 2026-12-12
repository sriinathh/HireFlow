from rest_framework import serializers

from .models import Interview


class InterviewSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source="application.job.title", read_only=True)
    company_name = serializers.CharField(source="application.job.company.name", read_only=True)
    candidate_name = serializers.SerializerMethodField()
    candidate_email = serializers.EmailField(source="application.candidate.email", read_only=True)

    class Meta:
        model = Interview
        fields = [
            "id",
            "application",
            "job_title",
            "company_name",
            "candidate_name",
            "candidate_email",
            "scheduled_at",
            "duration_minutes",
            "interview_type",
            "meeting_link",
            "location",
            "notes",
            "status",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def get_candidate_name(self, obj):
        c = obj.application.candidate
        return f"{c.first_name} {c.last_name}".strip() or c.email
