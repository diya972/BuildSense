
from django.urls import path

from .views import (
    SellerRegistrationView,
    SellerLoginView,
    SellerProfileView,
    SellerPropertyListCreateView,
    SellerPropertyDetailView,
    SellerPropertyImageUploadView,
    SellerBuyerEnquiryListView,
    SellerBuyerEnquiryDetailView,
    BuyerPropertyListView,
    BuyerPropertyDetailView,
    BuyerEnquiryListCreateView,
    BuyerRegistrationView,
    BuyerLoginView,
    BuyerProfileView,
)


urlpatterns = [

    # ==========================================
    # 1. SELLER AUTHENTICATION
    # ==========================================

    path(
        'register/',
        SellerRegistrationView.as_view(),
        name='seller-register'
    ),

    path(
        'login/',
        SellerLoginView.as_view(),
        name='seller-login'
    ),

    path(
        'profile/',
        SellerProfileView.as_view(),
        name='seller-profile'
    ),


    # ==========================================
    # 2. SELLER PROPERTY MANAGEMENT
    # ==========================================

    path(
        'properties/',
        SellerPropertyListCreateView.as_view(),
        name='seller-properties'
    ),

    path(
        'properties/<int:pk>/',
        SellerPropertyDetailView.as_view(),
        name='seller-property-detail'
    ),

    path(
        'properties/<int:pk>/images/',
        SellerPropertyImageUploadView.as_view(),
        name='seller-property-images'
    ),


    # ==========================================
    # 3. SELLER BUYER ENQUIRIES
    # ==========================================

    path(
        'enquiries/',
        SellerBuyerEnquiryListView.as_view(),
        name='seller-enquiries'
    ),

    path(
        'enquiries/<int:pk>/',
        SellerBuyerEnquiryDetailView.as_view(),
        name='seller-enquiry-detail'
    ),


    # ==========================================
    # 4. BUYER PROPERTY LISTING
    # ==========================================

    path(
        'buyer/properties/',
        BuyerPropertyListView.as_view(),
        name='buyer-properties'
    ),

    path(
        'buyer/properties/<int:pk>/',
        BuyerPropertyDetailView.as_view(),
        name='buyer-property-detail'
    ),


    # ==========================================
    # 5. BUYER ENQUIRIES
    # ==========================================

    path(
        'buyer/enquiries/',
        BuyerEnquiryListCreateView.as_view(),
        name='buyer-enquiries'
    ),


    # ==========================================
    # 6. BUYER AUTHENTICATION
    # ==========================================

    path(
        'buyer/register/',
        BuyerRegistrationView.as_view(),
        name='buyer-register'
    ),

    path(
        'buyer/login/',
        BuyerLoginView.as_view(),
        name='buyer-login'
    ),

    path(
        'buyer/profile/',
        BuyerProfileView.as_view(),
        name='buyer-profile'
    ),

]
