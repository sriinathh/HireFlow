from rest_framework import serializers

from .models import Resume


class ResumeSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Resume
        fields = [
            "id",
            "title",
            "file",
            "file_url",
            "file_name",
            "file_size",
            "file_type",
            "is_primary",
            "parsed_summary",
            "uploaded_at",
        ]
        read_only_fields = ["id", "file_name", "file_size", "file_type", "uploaded_at"]

    def get_file_url(self, obj):
        request = self.context.get("request")
        if obj.file and hasattr(obj.file, "url"):
            return request.build_absolute_uri(obj.file.url) if request else obj.file.url
        return None
