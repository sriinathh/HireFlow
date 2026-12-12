import os
from rest_framework import generics, permissions, serializers, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from .models import Resume
from .serializers import ResumeSerializer

ALLOWED_EXTENSIONS = {".pdf", ".doc", ".docx", ".txt"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


class ResumeListCreateView(generics.ListCreateAPIView):
    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = None

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        uploaded_file = self.request.FILES.get("file")
        if uploaded_file:
            ext = os.path.splitext(uploaded_file.name)[1].lower()
            if ext not in ALLOWED_EXTENSIONS:
                raise serializers.ValidationError(
                    {"file": "Unsupported file type. Upload PDF, DOC, DOCX, or TXT."}
                )
            if uploaded_file.size > MAX_FILE_SIZE:
                raise serializers.ValidationError({"file": "File size must be under 10 MB."})
            file_name = uploaded_file.name
            file_size = uploaded_file.size
            file_type = uploaded_file.content_type or "application/pdf"
        else:
            file_name = self.request.data.get("file_name", "Resume.pdf")
            file_size = int(self.request.data.get("file_size", 142000))
            file_type = self.request.data.get("file_type", "application/pdf")

        is_primary = str(self.request.data.get("is_primary", "true")).lower() in ("true", "1", "yes")
        if is_primary:
            Resume.objects.filter(user=self.request.user).update(is_primary=False)

        title = self.request.data.get("title") or os.path.splitext(file_name)[0]
        summary = self.request.data.get(
            "parsed_summary",
            "Experienced product & engineering professional with strong full-stack delivery.",
        )
        serializer.save(
            user=self.request.user,
            title=title,
            file_name=file_name,
            file_size=file_size,
            file_type=file_type,
            is_primary=is_primary,
            parsed_summary=summary,
        )


class ResumeDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)

    def patch(self, request, *args, **kwargs):
        instance = self.get_object()
        if request.data.get("is_primary"):
            Resume.objects.filter(user=request.user).update(is_primary=False)
        return super().patch(request, *args, **kwargs)
