
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import serializers

from .models import (
    UserProfile,
    Property,
    PropertyImage,
    BuyerEnquiry,
)


# ==========================================
# 1. SELLER REGISTRATION SERIALIZER
# ==========================================

class SellerRegistrationSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=15)
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'full_name',
            'phone',
        ]

    def create(self, validated_data):
        full_name = validated_data.pop('full_name')
        phone = validated_data.pop('phone')
        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        UserProfile.objects.create(
            user=user,
            full_name=full_name,
            phone=phone,
            role='seller'
        )

        return user


# ==========================================
# 2. PROPERTY IMAGE SERIALIZER
# ==========================================

class PropertyImageSerializer(serializers.ModelSerializer):

    class Meta:
        model = PropertyImage
        fields = [
            'id',
            'image',
            'uploaded_at',
        ]


# ==========================================
# 3. PROPERTY SERIALIZER
# ==========================================

class PropertySerializer(serializers.ModelSerializer):

    images = PropertyImageSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Property
        fields = [
            'id',
            'seller',
            'title',
            'property_type',
            'description',
            'price',
            'address',
            'city',
            'state',
            'pincode',
            'area',
            'bedrooms',
            'bathrooms',
            'status',
            'images',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'seller',
            'created_at',
            'updated_at',
        ]


# ==========================================
# 4. BUYER ENQUIRY SERIALIZER (SELLER SIDE)
# ==========================================

class BuyerEnquirySerializer(serializers.ModelSerializer):

    buyer_name = serializers.CharField(
        source='buyer.profile.full_name',
        read_only=True
    )

    buyer_username = serializers.CharField(
        source='buyer.username',
        read_only=True
    )

    buyer_email = serializers.EmailField(
        source='buyer.email',
        read_only=True
    )

    buyer_phone = serializers.CharField(
        source='buyer.profile.phone',
        read_only=True
    )

    property_title = serializers.CharField(
        source='property.title',
        read_only=True
    )

    class Meta:
        model = BuyerEnquiry
        fields = [
            'id',
            'property',
            'property_title',
            'buyer',
            'buyer_name',
            'buyer_username',
            'buyer_email',
            'buyer_phone',
            'seller',
            'message',
            'seller_response',
            'status',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'buyer',
            'seller',
            'created_at',
            'updated_at',
        ]


# ==========================================
# 5. BUYER ENQUIRY CREATE SERIALIZER
# ==========================================

class BuyerEnquiryCreateSerializer(serializers.ModelSerializer):

    property_title = serializers.CharField(
        source='property.title',
        read_only=True
    )

    message = serializers.CharField(
        required=True,
        allow_blank=False,
        trim_whitespace=True
    )

    class Meta:
        model = BuyerEnquiry

        fields = [
            'id',
            'property',
            'property_title',
            'buyer',
            'seller',
            'message',
            'seller_response',
            'status',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'property_title',
            'buyer',
            'seller',
            'seller_response',
            'status',
            'created_at',
            'updated_at',
        ]

    def validate_property(self, value):

        if value.status in ['booked', 'sold']:
            raise serializers.ValidationError(
                "This property is no longer available for enquiries."
            )

        return value

    def create(self, validated_data):

        buyer = self.context['request'].user
        property_obj = validated_data['property']

        enquiry = BuyerEnquiry.objects.create(
            buyer=buyer,
            seller=property_obj.seller,
            status='pending',
            **validated_data
        )

        return enquiry


# ==========================================
# 6. BUYER REGISTRATION SERIALIZER
# ==========================================

class BuyerRegistrationSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(
        max_length=150,
        required=True,
        allow_blank=False,
        write_only=True
    )

    phone = serializers.CharField(
        max_length=15,
        required=True,
        allow_blank=False,
        write_only=True
    )

    email = serializers.EmailField(
        required=True,
        allow_blank=False
    )

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        trim_whitespace=False
    )

    class Meta:
        model = User

        fields = [
            'username',
            'email',
            'password',
            'full_name',
            'phone',
        ]

    def validate_email(self, value):

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def validate_phone(self, value):

        if not value.isascii() or not value.isdigit():
            raise serializers.ValidationError(
                "Phone number must contain only digits."
            )

        if len(value) < 10 or len(value) > 15:
            raise serializers.ValidationError(
                "Phone number must contain 10 to 15 digits."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):

        full_name = validated_data.pop('full_name')
        phone = validated_data.pop('phone')
        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        UserProfile.objects.create(
            user=user,
            full_name=full_name,
            phone=phone,
            role='buyer'
        )

        return user
