from core import views
from django.contrib import admin
from django.urls import path

urlpatterns = [
    path('admin/', admin.site.urls),

    path('', views.home, name='home'),
    path('broker/', views.broker_dashboard, name='broker_dashboard'),
    path('broker/enquiries/', views.buyer_enquiries, name='buyer_enquiries'),

    # Main API
    path('api/', views.api_home, name='api_home'),

    # Construction Requests API
    path(
        'api/construction-requests/',
        views.construction_requests_api,
        name='construction_requests_api'
    ),

    # Update Construction Request Status API
    path(
        'api/construction-requests/<int:request_id>/status/',
        views.update_construction_request_status,
        name='update_construction_request_status'
    ),

    path(
    'api/quotations/',
    views.quotations_api,
    name='quotations_api'
    ),

    path(
    'api/quotations/create/',
    views.create_quotation_api,
    name='create_quotation_api'
    ),

    path(
    'api/quotations/<int:quotation_id>/status/',
    views.update_quotation_status,
    name='update_quotation_status'
    ),

    # My Projects API
    path(
        'api/projects/',
        views.projects_api,
        name='projects_api'
    ),

    path(
    'api/projects/create/',
    views.create_project_api,
    name='create_project_api'
    ),

        # Construction Progress API
    path(
        'api/construction-progress/',
        views.construction_progress_api,
        name='construction_progress_api'
    ),

    path(
        'api/construction-progress/update/',
        views.update_construction_progress_api,
        name='update_construction_progress_api'
    ),

        # Project Expenses API
    path(
        'api/expenses/',
        views.project_expenses_api,
        name='project_expenses_api'
    ),

    path(
        'api/expenses/add/',
        views.add_project_expense_api,
        name='add_project_expense_api'
    ),

    # Project Payments API
    path(
        'api/payments/',
        views.project_payments_api,
        name='project_payments_api'
    ),
    path(
        'api/payments/add/',
        views.add_project_payment_api,
        name='add_project_payment_api'
    ),
    path(
        'api/payments/<int:payment_id>/status/',
        views.update_payment_status_api,
        name='update_payment_status_api'
    ),
    
    # Notifications API
    path(
        'api/notifications/',
        views.notifications_api,
        name='notifications_api'
    ),
    path(
        'api/notifications/add/',
        views.add_notification_api,
        name='add_notification_api'
    ),
    path(
        'api/notifications/<int:notification_id>/read/',
        views.mark_notification_read_api,
        name='mark_notification_read_api'
    ),

    path(
        'api/company-profile/', 
        views.company_profile_api, 
        name='company_profile_api'),
    path(
        'api/company-profile/update/', 
        views.update_company_profile_api, 
        name='update_company_profile_api'),
]