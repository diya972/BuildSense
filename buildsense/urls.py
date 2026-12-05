
from django.contrib import admin
from django.urls import path
from core import views


urlpatterns = [

    # ==========================================
    # DJANGO ADMIN
    # ==========================================

    path('admin/', admin.site.urls),


    # ==========================================
    # HOME PAGE
    # ==========================================

    path('', views.home, name='home'),


    # ==========================================
    # USER AUTHENTICATION
    # ==========================================

    path(
        'api/register/',
        views.register_user,
        name='register_user'
    ),

    path(
        'api/login/',
        views.login_user,
        name='login_user'
    ),


    # ==========================================
    # PROPERTY SEARCH
    # ==========================================

    path(
        'api/properties/search/',
        views.search_properties,
        name='search_properties'
    ),


    # ==========================================
    # PROPERTY MANAGEMENT
    # ==========================================

    path(
        'api/properties/add/',
        views.add_property,
        name='add_property'
    ),

    path(
        'api/properties/my-listings/',
        views.my_property_listings,
        name='my_property_listings'
    ),

    path(
        'api/properties/edit/<int:property_id>/',
        views.edit_property,
        name='edit_property'
    ),

    path(
        'api/properties/delete/<int:property_id>/',
        views.delete_property,
        name='delete_property'
    ),

    path(
        'api/properties/update-status/<int:property_id>/',
        views.update_property_status,
        name='update_property_status'
    ),


    # ==========================================
    # BUYER ENQUIRIES
    # ==========================================

    path(
        'api/enquiries/submit/',
        views.submit_buyer_enquiry,
        name='submit_buyer_enquiry'
    ),

    path(
        'api/enquiries/broker/',
        views.get_broker_enquiries,
        name='get_broker_enquiries'
    ),

    path(
        'api/enquiries/respond/<int:enquiry_id>/',
        views.respond_to_buyer_enquiry,
        name='respond_to_buyer_enquiry'
    ),

    path(
        'api/enquiries/buyer/',
        views.get_buyer_enquiries,
        name='get_buyer_enquiries'
    ),

    path(
        'api/site-visits/submit/',
        views.submit_site_visit,
        name='submit_site_visit'
    ),

    path(
        'api/site-visits/broker/',
        views.get_broker_site_visits,
        name='get_broker_site_visits'
    ),

    path(
        'api/site-visits/update/<int:booking_id>/',
        views.update_site_visit_status,
        name='update_site_visit_status'
    ),

    path(
        'api/site-visits/buyer/',
        views.get_buyer_site_visits,
        name='get_buyer_site_visits'
    ),

    path(
        'api/site-visits/cancel/<int:booking_id>/',
        views.cancel_site_visit,
        name='cancel_site_visit'
    ),
]

