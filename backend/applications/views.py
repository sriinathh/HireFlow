from django.utils import timezone
from rest_framework import generics, permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsRecruiter
from jobs.models import Job
from notifications.models import Notification
from resumes.models import Resume
from .models import Application
from .serializers import ApplicationSerializer


class ApplyJobView(generics.CreateAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        job = serializer.validated_data["job"]
        user = self.request.user
        if Application.objects.filter(job=job, candidate=user).exists():
            raise serializers.ValidationError({"detail": "You have already applied for this role."})

        resume = serializer.validated_data.get("resume")
        if not resume:
            resume = Resume.objects.filter(user=user, is_primary=True).first() or Resume.objects.filter(user=user).first()

        # Calculate simple skill match score
        candidate_skills = set()
        if hasattr(user, "candidate_profile"):
            for item in user.candidate_profile.skills or []:
                name = item.get("name", item) if isinstance(item, dict) else str(item)
                candidate_skills.add(name.lower())
        job_skills = {s.lower() for s in (job.skills or [])}
        if job_skills and candidate_skills:
            overlap = len(job_skills & candidate_skills)
            match_score = min(98, max(65, int(65 + (overlap / len(job_skills)) * 33)))
        else:
            match_score = 82

        timeline = [
            {
                "status": "Applied",
                "timestamp": timezone.now().isoformat(),
                "note": f"Application submitted for {job.title} at {job.company.name}.",
                "actor": user.get_full_name() or user.email,
            }
        ]
        application = serializer.save(
            candidate=user,
            resume=resume,
            status="Applied",
            timeline=timeline,
            match_score=match_score,
        )

        # Notify candidate & recruiter
        Notification.objects.create(
            user=user,
            title=f"Application Submitted: {job.title}",
            message=f"Your application to {job.company.name} has been received.",
            category="application",
            link="/applications",
        )
        Notification.objects.create(
            user=job.recruiter,
            title=f"New Applicant for {job.title}",
            message=f"{user.get_full_name() or user.email} applied with a {match_score}% skill match.",
            category="application",
            link="/recruiter",
        )
        return application


class MyApplicationsListView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        qs = Application.objects.filter(candidate=self.request.user).select_related(
            "job", "job__company", "resume", "candidate"
        ).prefetch_related("interviews")
        status_filter = self.request.query_params.get("status")
        if status_filter and status_filter != "All":
            qs = qs.filter(status=status_filter)
        return qs


class RecruiterApplicantsListView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsRecruiter]
    pagination_class = None

    def get_queryset(self):
        if self.request.user.role == "admin":
            qs = Application.objects.all()
        else:
            qs = Application.objects.filter(job__recruiter=self.request.user)
        qs = qs.select_related(
            "job", "job__company", "candidate", "candidate__candidate_profile", "resume"
        ).prefetch_related("interviews")

        job_id = self.request.query_params.get("job")
        if job_id:
            qs = qs.filter(job_id=job_id)
        status_filter = self.request.query_params.get("status")
        if status_filter and status_filter != "All":
            qs = qs.filter(status=status_filter)
        return qs


class UpdateApplicationStatusView(APIView):
    permission_classes = [IsRecruiter]

    def patch(self, request, pk):
        app = generics.get_object_or_404(Application, pk=pk)
        if request.user.role != "admin" and app.job.recruiter != request.user:
            return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)

        new_status = request.data.get("status")
        valid_statuses = {choice[0] for choice in Application.STATUS_CHOICES}
        if new_status not in valid_statuses:
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)

        note = request.data.get("note", f"Status updated to {new_status}.")
        recruiter_notes = request.data.get("recruiter_notes")
        if recruiter_notes is not None:
            app.recruiter_notes = recruiter_notes

        app.status = new_status
        timeline = list(app.timeline or [])
        timeline.append(
            {
                "status": new_status,
                "timestamp": timezone.now().isoformat(),
                "note": note,
                "actor": request.user.get_full_name() or request.user.email,
            }
        )
        app.timeline = timeline
        app.save()

        Notification.objects.create(
            user=app.candidate,
            title=f"Application Update: {app.job.title}",
            message=f"Your application at {app.job.company.name} moved to {new_status}.",
            category="application",
            link="/applications",
        )
        return Response(ApplicationSerializer(app, context={"request": request}).data)


class WithdrawApplicationView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        app = generics.get_object_or_404(Application, pk=pk, candidate=request.user)
        job_title = app.job.title
        recruiter = app.job.recruiter
        app.delete()
        Notification.objects.create(
            user=recruiter,
            title=f"Application Withdrawn: {job_title}",
            message=f"{request.user.get_full_name() or request.user.email} withdrew their application.",
            category="application",
            link="/recruiter",
        )
        return Response(status=status.HTTP_204_NO_CONTENT)
