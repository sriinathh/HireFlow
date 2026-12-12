from django.urls import path

from .views import (
    ApplyJobView,
    MyApplicationsListView,
    UpdateApplicationStatusView,
    WithdrawApplicationView,
)

urlpatterns = [
    path("", ApplyJobView.as_view(), name="application-create"),
    path("my/", MyApplicationsListView.as_view(), name="application-my"),
    path("<int:pk>/", WithdrawApplicationView.as_view(), name="application-withdraw"),
    path("<int:pk>/status/", UpdateApplicationStatusView.as_view(), name="application-status"),
]
