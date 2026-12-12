from django.urls import path

from .views import (
    AdminApproveJobView,
    AdminOverviewView,
    AdminToggleUserActiveView,
    AdminVerifyCompanyView,
    DashboardOverviewView,
    PlatformStatsPublicView,
)

urlpatterns = [
    path("overview/", DashboardOverviewView.as_view(), name="dashboard-overview"),
    path("public-stats/", PlatformStatsPublicView.as_view(), name="dashboard-public-stats"),
    path("admin/", AdminOverviewView.as_view(), name="admin-overview"),
    path("admin/users/<int:pk>/toggle/", AdminToggleUserActiveView.as_view(), name="admin-user-toggle"),
    path("admin/jobs/<int:pk>/status/", AdminApproveJobView.as_view(), name="admin-job-status"),
    path("admin/companies/<int:pk>/verify/", AdminVerifyCompanyView.as_view(), name="admin-company-verify"),
]
