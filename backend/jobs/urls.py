from django.urls import path

from .views import (
    JobCreateView,
    JobDetailView,
    JobListView,
    SavedJobsListView,
    ToggleSaveJobView,
)

urlpatterns = [
    path("", JobListView.as_view(), name="job-list"),
    path("create/", JobCreateView.as_view(), name="job-create"),
    path("saved/", SavedJobsListView.as_view(), name="job-saved-list"),
    path("<int:pk>/", JobDetailView.as_view(), name="job-detail"),
    path("<int:pk>/save/", ToggleSaveJobView.as_view(), name="job-toggle-save"),
]
