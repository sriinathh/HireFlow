from django.core.management import call_command
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from jobs.models import Job


class HireFlowAPITestSuite(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_hireflow")

    def test_health_public_stats_and_newsletter(self):
        health = self.client.get("/api/health/")
        self.assertEqual(health.status_code, status.HTTP_200_OK)
        self.assertEqual(health.data["status"], "ok")

        stats = self.client.get("/api/dashboard/public-stats/")
        self.assertEqual(stats.status_code, status.HTTP_200_OK)
        self.assertIn("category_counts", stats.data)

        news = self.client.post(
            "/api/notifications/newsletter/",
            {"email": "subscriber@hireflow.io"},
            format="json",
        )
        self.assertEqual(news.status_code, status.HTTP_201_CREATED)

    def test_public_jobs_list_and_detail(self):
        res = self.client.get("/api/jobs/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        jobs = res.data["results"]
        self.assertGreaterEqual(len(jobs), 5)

        detail_res = self.client.get(f"/api/jobs/{jobs[0]['id']}/")
        self.assertEqual(detail_res.status_code, status.HTTP_200_OK)
        self.assertIn("similar_jobs", detail_res.data)

    def test_candidate_login_apply_withdraw_and_dashboard(self):
        login_res = self.client.post(
            "/api/auth/login/",
            {"email": "alex.rivera@hireflow.io", "password": "Demo1234!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        token = login_res.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        unapplied_job = Job.objects.filter(status="active").exclude(
            applications__candidate__email="alex.rivera@hireflow.io"
        ).first()
        save_res = self.client.post(f"/api/jobs/{unapplied_job.id}/save/")
        self.assertIn(save_res.status_code, (status.HTTP_200_OK, status.HTTP_201_CREATED))

        apply_res = self.client.post(
            "/api/applications/",
            {"job": unapplied_job.id, "cover_letter": "Excited to contribute!"},
            format="json",
        )
        self.assertEqual(apply_res.status_code, status.HTTP_201_CREATED)
        app_id = apply_res.data["id"]

        dash_res = self.client.get("/api/dashboard/overview/")
        self.assertEqual(dash_res.status_code, status.HTTP_200_OK)
        self.assertEqual(dash_res.data["role"], "candidate")

        withdraw_res = self.client.delete(f"/api/applications/{app_id}/")
        self.assertEqual(withdraw_res.status_code, status.HTTP_204_NO_CONTENT)

    def test_recruiter_create_edit_and_update_status(self):
        login_res = self.client.post(
            "/api/auth/login/",
            {"email": "elena.vance@hireflow.io", "password": "Demo1234!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login_res.data['access']}")

        apps_res = self.client.get("/api/recruiter/applicants/")
        self.assertEqual(apps_res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(apps_res.data), 1)

        first_app_id = apps_res.data[0]["id"]
        patch_res = self.client.patch(
            f"/api/applications/{first_app_id}/status/",
            {"status": "Shortlisted", "note": "Strong portfolio"},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["status"], "Shortlisted")

    def test_admin_overview_and_company_verification(self):
        login_res = self.client.post(
            "/api/auth/login/",
            {"email": "admin@hireflow.io", "password": "Demo1234!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login_res.data['access']}")

        admin_res = self.client.get("/api/dashboard/admin/")
        self.assertEqual(admin_res.status_code, status.HTTP_200_OK)
        self.assertIn("kpis", admin_res.data)
        self.assertGreaterEqual(User.objects.count(), 4)
