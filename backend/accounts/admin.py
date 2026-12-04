
from django.contrib import admin
from .models import UserProfile, Property, PropertyImage


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'phone', 'role', 'user')
    list_filter = ('role',)
    search_fields = ('full_name', 'phone')


class PropertyImageInline(admin.TabularInline):
    model = PropertyImage
    extra = 1


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'seller',
        'property_type',
        'price',
        'city',
        'status'
    )

    list_filter = (
        'property_type',
        'status',
        'city'
    )

    search_fields = (
        'title',
        'city',
        'seller__username'
    )

    inlines = [PropertyImageInline]


@admin.register(PropertyImage)
class PropertyImageAdmin(admin.ModelAdmin):
    list_display = ('property', 'uploaded_at')
