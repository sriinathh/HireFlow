from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsRecruiter
from companies.models import Company
from .models import Job, SavedJob
from .serializers import JobSerializer, SavedJobSerializer


class JobListView(generics.ListAPIView):
    serializer_class = JobSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Job.objects.select_related("company", "recruiter").all()
        params = self.request.query_params

        if params.get("include_all") != "true":
            qs = qs.filter(status="active")

        search = params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(company__name__icontains=search)
                | Q(category__icontains=search)
            )

        location = params.get("location", "").strip()
        if location and location.lower() != "all":
            qs = qs.filter(location__icontains=location)

        category = params.get("category", "").strip()
        if category and category.lower() != "all":
            qs = qs.filter(category__iexact=category)

        work_mode = params.get("work_mode", "").strip()
        if work_mode and work_mode.lower() != "all":
            qs = qs.filter(work_mode__iexact=work_mode)

        employment_type = params.get("employment_type", "").strip()
        if employment_type and employment_type.lower() != "all":
            qs = qs.filter(employment_type__iexact=employment_type)

        experience_level = params.get("experience_level", "").strip()
        if experience_level and experience_level.lower() != "all":
            qs = qs.filter(experience_level__iexact=experience_level)

        company_id = params.get("company")
        if company_id:
            qs = qs.filter(company_id=company_id)

        salary_min = params.get("salary_min")
        if salary_min and salary_min.isdigit():
            qs = qs.filter(salary_max__gte=int(salary_min))

        skill = params.get("skill", "").strip()
        if skill:
            # SQLite JSON containment fallback: filter in Python if needed or icontains on text
            matching_ids = [
                job.id
                for job in qs
                if any(skill.lower() in s.lower() for s in (job.skills or []))
            ]
            qs = qs.filter(id__in=matching_ids)

        if params.get("trending") == "true":
            qs = qs.filter(is_trending=True)

        sort = params.get("sort", "newest")
        if sort == "salary_desc":
            qs = qs.order_by("-salary_max", "-created_at")
        elif sort == "salary_asc":
            qs = qs.order_by("salary_min", "-created_at")
        elif sort == "popular":
            qs = qs.order_by("-views_count", "-created_at")
        else:
            qs = qs.order_by("-is_trending", "-created_at")

        return qs


class JobDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Job.objects.select_related("company", "recruiter").all()
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method in ("PUT", "PATCH", "DELETE"):
            return [IsRecruiter()]
        return [permissions.AllowAny()]

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        Job.objects.filter(pk=instance.pk).update(views_count=instance.views_count + 1)
        instance.views_count += 1
        serializer = self.get_serializer(instance)
        similar = (
            Job.objects.filter(status="active", category=instance.category)
            .exclude(pk=instance.pk)[:3]
        )
        data = serializer.data
        data["similar_jobs"] = JobSerializer(similar, many=True, context={"request": request}).data
        return Response(data)

    def perform_update(self, serializer):
        job = self.get_object()
        if self.request.user.role != "admin" and job.recruiter != self.request.user:
            raise permissions.PermissionDenied("You can only edit your own job postings.")
        serializer.save()


class JobCreateView(generics.CreateAPIView):
    serializer_class = JobSerializer
    permission_classes = [IsRecruiter]

    def perform_create(self, serializer):
        company = serializer.validated_data.get("company")
        if not company and hasattr(self.request.user, "recruiter_profile"):
            company = self.request.user.recruiter_profile.company
        if not company:
            company = Company.objects.first()
        serializer.save(recruiter=self.request.user, company=company)


class ToggleSaveJobView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        job = generics.get_object_or_404(Job, pk=pk)
        saved, created = SavedJob.objects.get_or_create(user=request.user, job=job)
        if not created:
            saved.delete()
            return Response({"saved": False, "job_id": job.id})
        return Response({"saved": True, "job_id": job.id}, status=status.HTTP_201_CREATED)


class SavedJobsListView(generics.ListAPIView):
    serializer_class = SavedJobSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return SavedJob.objects.filter(user=self.request.user).select_related("job", "job__company")


class RecruiterJobsListView(generics.ListAPIView):
    serializer_class = JobSerializer
    permission_classes = [IsRecruiter]
    pagination_class = None

    def get_queryset(self):
        if self.request.user.role == "admin":
            return Job.objects.select_related("company").all()
        return Job.objects.filter(recruiter=self.request.user).select_related("company")
