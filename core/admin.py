
from django.contrib import admin
from .models import UserProfile, Property, BuyerEnquiry, SiteVisitBooking


# ==========================================
# USER PROFILE ADMIN
# ==========================================

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'full_name',
        'user',
        'phone',
        'role',
        'created_at'
    )

    list_filter = ('role', 'created_at')

    search_fields = (
        'full_name',
        'user__username',
        'user__email',
        'phone'
    )


# ==========================================
# PROPERTY ADMIN
# ==========================================

@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'title',
        'location',
        'property_type',
        'price',
        'bedrooms',
        'area',
        'status',
        'broker'
    )

    list_filter = (
        'property_type',
        'status',
        'location'
    )

    search_fields = (
        'title',
        'location',
        'description',
        'broker__username'
    )


# ==========================================
# BUYER ENQUIRY ADMIN
# ==========================================

@admin.register(BuyerEnquiry)
class BuyerEnquiryAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'property',
        'buyer',
        'broker',
        'status',
        'created_at'
    )

    list_filter = (
        'status',
        'created_at'
    )

    search_fields = (
        'property__title',
        'buyer__username',
        'broker__username',
        'message'
    )

    readonly_fields = (
        'created_at',
        'updated_at'
    )


# ==========================================
# SITE VISIT BOOKING ADMIN
# ==========================================

@admin.register(SiteVisitBooking)
class SiteVisitBookingAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'property',
        'buyer',
        'broker',
        'visit_date',
        'visit_time',
        'status',
        'created_at'
    )

    list_filter = (
        'status',
        'visit_date',
        'created_at'
    )

    search_fields = (
        'property__title',
        'buyer__username',
        'broker__username',
        'message'
    )

    readonly_fields = (
        'created_at',
        'updated_at'
    )
