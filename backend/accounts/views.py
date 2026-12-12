from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from notifications.models import Notification
from .models import CandidateProfile, RecruiterProfile
from .serializers import (
    CandidateProfileSerializer,
    LoginSerializer,
    RecruiterProfileSerializer,
    RegisterSerializer,
    UserSerializer,
)


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        Notification.objects.create(
            user=user,
            title="Welcome to HireFlow!",
            message="Complete your profile to unlock personalized matches and direct recruiter invites.",
            category="system",
            link="/profile" if user.role == "candidate" else "/recruiter",
        )
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        user = request.user
        for field in ("first_name", "last_name", "phone", "avatar_color"):
            if field in request.data:
                setattr(user, field, request.data[field])
        user.save()

        if user.role == "candidate":
            profile, _ = CandidateProfile.objects.get_or_create(user=user)
            profile_data = request.data.get("candidate_profile", request.data)
            p_ser = CandidateProfileSerializer(profile, data=profile_data, partial=True)
            p_ser.is_valid(raise_exception=True)
            p_ser.save()
        elif user.role == "recruiter":
            profile, _ = RecruiterProfile.objects.get_or_create(user=user)
            profile_data = request.data.get("recruiter_profile", request.data)
            p_ser = RecruiterProfileSerializer(profile, data=profile_data, partial=True)
            p_ser.is_valid(raise_exception=True)
            p_ser.save()

        return Response(UserSerializer(user).data)


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        current_password = request.data.get("current_password", "")
        new_password = request.data.get("new_password", "")
        if not request.user.check_password(current_password):
            return Response(
                {"detail": "Current password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(new_password) < 6:
            return Response(
                {"detail": "New password must be at least 6 characters."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        request.user.set_password(new_password)
        request.user.save()
        return Response({"detail": "Password updated successfully."})


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        return Response({"detail": "Signed out cleanly."})
