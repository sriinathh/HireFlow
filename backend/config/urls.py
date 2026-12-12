from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from applications.views import RecruiterApplicantsListView
from jobs.views import RecruiterJobsListView


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(_request):
    return Response({"status": "ok", "service": "HireFlow API"})


urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/health/", health_check, name="api-health"),
    path("api/auth/", include("accounts.urls")),
    path("api/companies/", include("companies.urls")),
    path("api/jobs/", include("jobs.urls")),
    path("api/applications/", include("applications.urls")),
    path("api/resumes/", include("resumes.urls")),
    path("api/interviews/", include("interviews.urls")),
    path("api/notifications/", include("notifications.urls")),
    path("api/dashboard/", include("dashboard.urls")),
    path("api/recruiter/applicants/", RecruiterApplicantsListView.as_view(), name="recruiter-applicants"),
    path("api/recruiter/jobs/", RecruiterJobsListView.as_view(), name="recruiter-jobs"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
