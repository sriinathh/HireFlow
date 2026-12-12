from django.utils.text import slugify
from rest_framework import generics, permissions

from accounts.permissions import IsRecruiter
from .models import Company
from .serializers import CompanySerializer


class CompanyListCreateView(generics.ListCreateAPIView):
    serializer_class = CompanySerializer
    pagination_class = None

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsRecruiter()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = Company.objects.all()
        search = self.request.query_params.get("search", "").strip()
        featured = self.request.query_params.get("featured")
        if search:
            qs = qs.filter(name__icontains=search) | qs.filter(industry__icontains=search)
        if featured == "true":
            qs = qs.filter(is_featured=True)
        return qs.distinct()

    def perform_create(self, serializer):
        name = serializer.validated_data["name"]
        base_slug = slugify(name) or "company"
        slug = base_slug
        idx = 1
        while Company.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{idx}"
            idx += 1
        initials = serializer.validated_data.get("logo_initials") or "".join(
            p[0].upper() for p in name.split()[:2]
        )
        serializer.save(created_by=self.request.user, slug=slug, logo_initials=initials[:4])


class CompanyDetailView(generics.RetrieveUpdateAPIView):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer

    def get_permissions(self):
        if self.request.method in ("PUT", "PATCH"):
            return [IsRecruiter()]
        return [permissions.AllowAny()]
