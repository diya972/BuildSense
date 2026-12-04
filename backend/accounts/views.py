
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import transaction

from rest_framework import generics, permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Property, PropertyImage, BuyerEnquiry
from .serializers import (
    SellerRegistrationSerializer,
    PropertySerializer,
    PropertyImageSerializer,
    BuyerEnquirySerializer,
    BuyerEnquiryCreateSerializer,
    BuyerRegistrationSerializer,
)


# ==========================================
# 1. SELLER REGISTRATION
# ==========================================

class SellerRegistrationView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = SellerRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            'message': 'Seller registered successfully.',
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'full_name': user.profile.full_name,
                'role': user.profile.role,
            }
        }, status=status.HTTP_201_CREATED)


# ==========================================
# 2. SELLER LOGIN
# ==========================================

class SellerLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return Response({
                'error': 'Username and password are required.'
            }, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(
            username=username,
            password=password
        )

        if user is None:
            return Response({
                'error': 'Invalid username or password.'
            }, status=status.HTTP_401_UNAUTHORIZED)

        if not hasattr(user, 'profile') or user.profile.role != 'seller':
            return Response({
                'error': 'This account is not registered as a Seller.'
            }, status=status.HTTP_403_FORBIDDEN)

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            'message': 'Seller login successful.',
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'full_name': user.profile.full_name,
                'role': user.profile.role,
            }
        }, status=status.HTTP_200_OK)


# ==========================================
# 3. SELLER PROFILE
# ==========================================

class SellerProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if not hasattr(request.user, 'profile'):
            return Response({
                'error': 'Seller profile not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        if request.user.profile.role != 'seller':
            return Response({
                'error': 'Seller access required.'
            }, status=status.HTTP_403_FORBIDDEN)

        profile = request.user.profile

        return Response({
            'id': request.user.id,
            'username': request.user.username,
            'email': request.user.email,
            'full_name': profile.full_name,
            'phone': profile.phone,
            'role': profile.role,
        })


# ==========================================
# 4. SELLER PERMISSION
# ==========================================

class IsSeller(permissions.BasePermission):

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and hasattr(request.user, 'profile')
            and request.user.profile.role == 'seller'
        )


# ==========================================
# 5. LIST AND ADD PROPERTIES
# ==========================================

class SellerPropertyListCreateView(generics.ListCreateAPIView):
    serializer_class = PropertySerializer
    permission_classes = [IsSeller]

    def get_queryset(self):
        return Property.objects.filter(
            seller=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)


# ==========================================
# 6. VIEW, UPDATE AND DELETE PROPERTY
# ==========================================

class SellerPropertyDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PropertySerializer
    permission_classes = [IsSeller]

    def get_queryset(self):
        return Property.objects.filter(
            seller=self.request.user
        )


# ==========================================
# 7. UPLOAD MULTIPLE PROPERTY IMAGES
# ==========================================

class SellerPropertyImageUploadView(APIView):
    permission_classes = [IsSeller]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, pk):

        try:
            property_obj = Property.objects.get(
                pk=pk,
                seller=request.user
            )

        except Property.DoesNotExist:
            return Response({
                'error': 'Property not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        images = request.FILES.getlist('images')

        if not images:
            return Response({
                'error': 'Please select at least one image.'
            }, status=status.HTTP_400_BAD_REQUEST)

        uploaded_images = []

        for image in images:
            property_image = PropertyImage.objects.create(
                property=property_obj,
                image=image
            )

            uploaded_images.append(
                PropertyImageSerializer(property_image).data
            )

        return Response({
            'message': 'Property images uploaded successfully.',
            'images': uploaded_images
        }, status=status.HTTP_201_CREATED)


# ==========================================
# 8. SELLER BUYER ENQUIRIES
# ==========================================

class SellerBuyerEnquiryListView(generics.ListAPIView):
    serializer_class = BuyerEnquirySerializer
    permission_classes = [IsSeller]

    def get_queryset(self):
        return BuyerEnquiry.objects.filter(
            seller=self.request.user
        ).select_related(
            'buyer',
            'buyer__profile',
            'property'
        ).order_by('-created_at')


# ==========================================
# 9. VIEW AND RESPOND TO BUYER ENQUIRY
# ==========================================

class SellerBuyerEnquiryDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = BuyerEnquirySerializer
    permission_classes = [IsSeller]
    http_method_names = ['get', 'patch', 'put', 'head', 'options']

    def get_queryset(self):
        return BuyerEnquiry.objects.filter(
            seller=self.request.user
        ).select_related(
            'buyer',
            'buyer__profile',
            'property'
        )

    def update(self, request, *args, **kwargs):
        enquiry = self.get_object()

        response_message = request.data.get('seller_response')
        enquiry_status = request.data.get('status')

        if response_message is not None:
            enquiry.seller_response = response_message
            enquiry.status = 'responded'

        if enquiry_status is not None:
            valid_statuses = [
                'pending',
                'responded',
                'closed',
            ]

            if enquiry_status not in valid_statuses:
                return Response({
                    'error': 'Invalid enquiry status.'
                }, status=status.HTTP_400_BAD_REQUEST)

            enquiry.status = enquiry_status

        enquiry.save()

        serializer = self.get_serializer(enquiry)

        return Response(serializer.data)


# ==========================================
# 10. BUYER PERMISSION
# ==========================================

class IsBuyer(permissions.BasePermission):

    message = 'Buyer access required.'

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and hasattr(request.user, 'profile')
            and request.user.profile.role == 'buyer'
        )


# ==========================================
# 11. BUYER PROPERTY LIST
# ==========================================

class BuyerPropertyListView(generics.ListAPIView):
    serializer_class = PropertySerializer
    permission_classes = [IsBuyer]

    def get_queryset(self):
        return Property.objects.filter(
            status__in=['available', 'negotiation']
        ).prefetch_related(
            'images'
        ).order_by('-created_at')


# ==========================================
# 12. BUYER PROPERTY DETAILS
# ==========================================

class BuyerPropertyDetailView(generics.RetrieveAPIView):
    serializer_class = PropertySerializer
    permission_classes = [IsBuyer]

    def get_queryset(self):
        return Property.objects.filter(
            status__in=['available', 'negotiation']
        ).prefetch_related('images')


# ==========================================
# 13. BUYER ENQUIRY LIST AND CREATE
# ==========================================

class BuyerEnquiryListCreateView(generics.ListCreateAPIView):
    serializer_class = BuyerEnquiryCreateSerializer
    permission_classes = [IsBuyer]

    def get_queryset(self):
        return BuyerEnquiry.objects.filter(
            buyer=self.request.user
        ).select_related(
            'property',
            'seller'
        ).order_by('-created_at')


# ==========================================
# 14. BUYER REGISTRATION
# ==========================================

class BuyerRegistrationView(generics.CreateAPIView):

    queryset = User.objects.all()
    serializer_class = BuyerRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    @transaction.atomic
    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        token, created = Token.objects.get_or_create(
            user=user
        )

        return Response({
            'message': 'Buyer registered successfully.',
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'full_name': user.profile.full_name,
                'phone': user.profile.phone,
                'role': user.profile.role,
            }
        }, status=status.HTTP_201_CREATED)


# ==========================================
# 15. BUYER LOGIN
# ==========================================

class BuyerLoginView(APIView):

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):

        username = request.data.get('username')
        password = request.data.get('password')

        if (
            not isinstance(username, str)
            or not isinstance(password, str)
            or not username.strip()
            or not password
        ):
            return Response({
                'error': 'Username and password are required.'
            }, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(
            request=request,
            username=username.strip(),
            password=password
        )

        if user is None:
            return Response({
                'error': 'Invalid username or password.'
            }, status=status.HTTP_401_UNAUTHORIZED)

        if (
            not hasattr(user, 'profile')
            or user.profile.role != 'buyer'
        ):
            return Response({
                'error': 'This account is not registered as a Buyer.'
            }, status=status.HTTP_403_FORBIDDEN)

        token, created = Token.objects.get_or_create(
            user=user
        )

        return Response({
            'message': 'Buyer login successful.',
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'full_name': user.profile.full_name,
                'phone': user.profile.phone,
                'role': user.profile.role,
            }
        }, status=status.HTTP_200_OK)


# ==========================================
# 16. BUYER PROFILE
# ==========================================

class BuyerProfileView(APIView):

    permission_classes = [IsBuyer]

    def get(self, request):

        user = request.user
        profile = user.profile

        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'full_name': profile.full_name,
            'phone': profile.phone,
            'role': profile.role,
        }, status=status.HTTP_200_OK)
    