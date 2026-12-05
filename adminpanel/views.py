from django.contrib.admin.views.decorators import staff_member_required
from django.http import JsonResponse


@staff_member_required
def admin_dashboard(request):

    dashboard_data = {
        "total_users": 0,
        "total_buyers": 0,
        "total_sellers": 0,
        "total_brokers": 0,
        "total_construction_companies": 0,
        "total_architects": 0,
        "pending_verifications": 0,
        "total_properties": 0,
        "total_projects": 0,
        "total_transactions": 0,
    }

    return JsonResponse({
        "message": "Welcome to BuildSense Admin Dashboard",
        "status": "success",
        "dashboard": dashboard_data
    })