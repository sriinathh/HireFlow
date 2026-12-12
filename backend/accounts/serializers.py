from django.contrib.auth import authenticate
from django.utils.text import slugify
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from companies.models import Company
from .models import CandidateProfile, RecruiterProfile, User


class CandidateProfileSerializer(serializers.ModelSerializer):
    profile_completion = serializers.ReadOnlyField()

    class Meta:
        model = CandidateProfile
        fields = [
            "id",
            "headline",
            "bio",
            "location",
            "experience_years",
            "expected_salary",
            "open_to_work",
            "skills",
            "experience",
            "education",
            "certifications",
            "portfolio_url",
            "github_url",
            "linkedin_url",
            "profile_completion",
            "updated_at",
        ]


class RecruiterProfileSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source="company.name", read_only=True)
    company_id = serializers.IntegerField(source="company.id", read_only=True)

    class Meta:
        model = RecruiterProfile
        fields = ["id", "company", "company_id", "company_name", "title", "department", "bio", "verified"]


class UserSerializer(serializers.ModelSerializer):
    candidate_profile = CandidateProfileSerializer(read_only=True)
    recruiter_profile = RecruiterProfileSerializer(read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "username",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "phone",
            "avatar_color",
            "is_active",
            "created_at",
            "candidate_profile",
            "recruiter_profile",
        ]
        read_only_fields = ["id", "created_at", "role"]

    def get_full_name(self, obj):
        name = f"{obj.first_name} {obj.last_name}".strip()
        return name or obj.username or obj.email.split("@")[0]


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    role = serializers.ChoiceField(choices=["candidate", "recruiter"], default="candidate")
    headline = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    company_name = serializers.CharField(max_length=160, required=False, allow_blank=True, default="")

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value.lower()

    def create(self, validated_data):
        email = validated_data["email"]
        role = validated_data["role"]
        base_username = slugify(email.split("@")[0]) or "user"
        username = base_username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}{counter}"
            counter += 1

        user = User.objects.create_user(
            username=username,
            email=email,
            password=validated_data["password"],
            first_name=validated_data["first_name"],
            last_name=validated_data.get("last_name", ""),
            role=role,
            avatar_color="#6366f1" if role == "candidate" else "#0ea5e9",
        )

        if role == "candidate":
            CandidateProfile.objects.create(
                user=user,
                headline=validated_data.get("headline") or "Software & Product Professional",
                open_to_work=True,
            )
        elif role == "recruiter":
            company = None
            comp_name = validated_data.get("company_name", "").strip()
            if comp_name:
                slug = slugify(comp_name) or "company"
                base_slug = slug
                idx = 1
                while Company.objects.filter(slug=slug).exists():
                    slug = f"{base_slug}-{idx}"
                    idx += 1
                initials = "".join(part[0].upper() for part in comp_name.split()[:2]) or "HF"
                company = Company.objects.create(
                    name=comp_name,
                    slug=slug,
                    logo_initials=initials,
                    created_by=user,
                    is_verified=False,
                )
            RecruiterProfile.objects.create(
                user=user,
                company=company,
                title=validated_data.get("headline") or "Talent Partner",
            )

        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get("email", "").lower().strip()
        password = attrs.get("password", "")
        user = authenticate(username=email, password=password)
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account has been suspended.")
        refresh = RefreshToken.for_user(user)
        return {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserSerializer(user).data,
        }
