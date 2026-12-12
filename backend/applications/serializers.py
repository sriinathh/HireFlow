from rest_framework import serializers

from accounts.serializers import UserSerializer
from interviews.models import Interview
from jobs.serializers import JobSerializer
from resumes.serializers import ResumeSerializer
from .models import Application


class InterviewInlineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Interview
        fields = [
            "id",
            "scheduled_at",
            "duration_minutes",
            "interview_type",
            "meeting_link",
            "location",
            "notes",
            "status",
        ]


class ApplicationSerializer(serializers.ModelSerializer):
    job_detail = JobSerializer(source="job", read_only=True)
    candidate_detail = UserSerializer(source="candidate", read_only=True)
    resume_detail = ResumeSerializer(source="resume", read_only=True)
    interviews = InterviewInlineSerializer(many=True, read_only=True)

    class Meta:
        model = Application
        fields = [
            "id",
            "job",
            "job_detail",
            "candidate",
            "candidate_detail",
            "resume",
            "resume_detail",
            "cover_letter",
            "status",
            "timeline",
            "recruiter_notes",
            "match_score",
            "interviews",
            "applied_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "candidate",
            "status",
            "timeline",
            "match_score",
            "applied_at",
            "updated_at",
        ]
