from django.utils import timezone
from rest_framework import generics, permissions

from accounts.permissions import IsRecruiter
from notifications.models import Notification
from .models import Interview
from .serializers import InterviewSerializer


class InterviewListCreateView(generics.ListCreateAPIView):
    serializer_class = InterviewSerializer
    pagination_class = None

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsRecruiter()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        qs = Interview.objects.select_related(
            "application", "application__job", "application__job__company", "application__candidate"
        )
        if user.role == "candidate":
            return qs.filter(application__candidate=user)
        if user.role == "recruiter":
            return qs.filter(application__job__recruiter=user)
        return qs

    def perform_create(self, serializer):
        interview = serializer.save(scheduled_by=self.request.user)
        app = interview.application
        if app.status not in ("Interview", "Selected"):
            app.status = "Interview"
            timeline = list(app.timeline or [])
            timeline.append(
                {
                    "status": "Interview",
                    "timestamp": timezone.now().isoformat(),
                    "note": f"{interview.interview_type} interview scheduled for {interview.scheduled_at.strftime('%b %d, %Y %H:%M UTC')}.",
                    "actor": self.request.user.get_full_name() or self.request.user.email,
                }
            )
            app.timeline = timeline
            app.save()

        Notification.objects.create(
            user=app.candidate,
            title=f"Interview Scheduled: {app.job.title}",
            message=f"{interview.interview_type} interview with {app.job.company.name} on {interview.scheduled_at.strftime('%b %d at %H:%M UTC')}.",
            category="interview",
            link="/applications",
        )


class InterviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "admin":
            return Interview.objects.all()
        if user.role == "recruiter":
            return Interview.objects.filter(application__job__recruiter=user)
        return Interview.objects.filter(application__candidate=user)
