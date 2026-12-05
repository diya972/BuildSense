
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
import json

from .models import (
    ConstructionRequest,
    Quotation,
    Project,
    ConstructionProgress,
    ProjectExpense,
    Payment,
    Notification,
    CompanyProfile,
)

def home(request):
    return render(request, 'home.html')


def broker_dashboard(request):
    return render(request, 'Broker/dashboard.html')


def buyer_enquiries(request):
    return render(request, 'Broker/enquiries.html')


def api_home(request):
    return JsonResponse({
        "message": "Welcome to BuildSense API!",
        "status": "success",
        "project": "BuildSense"
    })


@require_http_methods(["GET"])
def construction_requests_api(request):
    requests = ConstructionRequest.objects.all().order_by('-created_at')

    data = []

    for item in requests:
        data.append({
            "id": item.id,
            "buyer_name": item.buyer_name,
            "buyer_email": item.buyer_email,
            "buyer_phone": item.buyer_phone,
            "construction_location": item.construction_location,
            "property_type": item.property_type,
            "plot_area": str(item.plot_area),
            "construction_area": str(item.construction_area),
            "construction_requirements": item.construction_requirements,
            "estimated_budget": str(item.estimated_budget),
            "status": item.status,
            "created_at": item.created_at.isoformat(),
        })

    return JsonResponse({
        "status": "success",
        "total_requests": len(data),
        "requests": data
    })


@csrf_exempt
@require_http_methods(["PATCH"])
def update_construction_request_status(request, request_id):
    try:
        data = json.loads(request.body)
        new_status = data.get("status")

        valid_statuses = [
            "pending",
            "reviewing",
            "accepted",
            "rejected",
            "completed",
        ]

        if new_status not in valid_statuses:
            return JsonResponse({
                "status": "error",
                "message": "Invalid request status"
            }, status=400)

        construction_request = get_object_or_404(
            ConstructionRequest,
            id=request_id
        )

        construction_request.status = new_status
        construction_request.save()

        return JsonResponse({
            "status": "success",
            "message": "Construction request status updated successfully",
            "request_id": construction_request.id,
            "new_status": construction_request.status
        })

    except json.JSONDecodeError:
        return JsonResponse({
            "status": "error",
            "message": "Invalid JSON data"
        }, status=400)


@require_http_methods(["GET"])
def quotations_api(request):
    quotations = Quotation.objects.select_related(
        'construction_request'
    ).all().order_by('-created_at')

    data = []

    for item in quotations:
        data.append({
            "id": item.id,
            "request_id": item.construction_request.id,
            "buyer_name": item.construction_request.buyer_name,
            "property_type": item.construction_request.property_type,
            "material_cost": str(item.material_cost),
            "labour_cost": str(item.labour_cost),
            "other_charges": str(item.other_charges),
            "total_amount": str(item.total_amount),
            "quotation_validity": item.quotation_validity.isoformat(),
            "description": item.description,
            "status": item.status,
            "created_at": item.created_at.isoformat(),
        })

    return JsonResponse({
        "status": "success",
        "total_quotations": len(data),
        "quotations": data
    })


@csrf_exempt
@require_http_methods(["POST"])
def create_quotation_api(request):
    try:
        data = json.loads(request.body)

        construction_request = get_object_or_404(
            ConstructionRequest,
            id=data.get("request_id")
        )

        material_cost = float(data.get("material_cost", 0))
        labour_cost = float(data.get("labour_cost", 0))
        other_charges = float(data.get("other_charges", 0))

        if material_cost < 0 or labour_cost < 0 or other_charges < 0:
            return JsonResponse({
                "status": "error",
                "message": "Costs cannot be negative."
            }, status=400)

        total_amount = material_cost + labour_cost + other_charges

        quotation = Quotation.objects.create(
            construction_request=construction_request,
            material_cost=material_cost,
            labour_cost=labour_cost,
            other_charges=other_charges,
            total_amount=total_amount,
            quotation_validity=data.get("quotation_validity"),
            description=data.get("description", ""),
            status="draft"
        )

        return JsonResponse({
            "status": "success",
            "message": "Quotation created successfully.",
            "quotation_id": quotation.id,
            "total_amount": str(quotation.total_amount)
        }, status=201)

    except (json.JSONDecodeError, TypeError, ValueError):
        return JsonResponse({
            "status": "error",
            "message": "Invalid quotation data."
        }, status=400)


@csrf_exempt
@require_http_methods(["PATCH"])
def update_quotation_status(request, quotation_id):
    try:
        data = json.loads(request.body)
        new_status = data.get("status")

        valid_statuses = [
            "draft",
            "sent",
            "approved",
            "rejected",
        ]

        if new_status not in valid_statuses:
            return JsonResponse({
                "status": "error",
                "message": "Invalid quotation status."
            }, status=400)

        quotation = get_object_or_404(
            Quotation,
            id=quotation_id
        )

        quotation.status = new_status
        quotation.save()

        # Automatically create notification when approved
        if new_status == "approved":
            Notification.objects.create(
                title="Quotation Approved",
                message=(
                    f"The quotation for "
                    f"{quotation.construction_request.buyer_name} "
                    f"has been approved."
                ),
                notification_type="quotation",
            )

        return JsonResponse({
            "status": "success",
            "message": "Quotation status updated successfully.",
            "quotation_id": quotation.id,
            "new_status": quotation.status
        })

    except json.JSONDecodeError:
        return JsonResponse({
            "status": "error",
            "message": "Invalid JSON data."
        }, status=400)

@require_http_methods(["GET"])
def projects_api(request):
    projects = Project.objects.select_related(
        'construction_request'
    ).all().order_by('-created_at')

    data = []

    for item in projects:
        data.append({
            "id": item.id,
            "project_name": item.project_name,
            "request_id": item.construction_request.id,
            "buyer_name": item.construction_request.buyer_name,
            "buyer_email": item.construction_request.buyer_email,
            "buyer_phone": item.construction_request.buyer_phone,
            "property_type": item.construction_request.property_type,
            "location": item.construction_request.construction_location,
            "project_budget": str(item.project_budget),
            "start_date": item.start_date.isoformat(),
            "expected_completion_date": item.expected_completion_date.isoformat(),
            "status": item.status,
            "description": item.description,
            "created_at": item.created_at.isoformat(),
        })

    return JsonResponse({
        "status": "success",
        "total_projects": len(data),
        "projects": data
    })


@csrf_exempt
@require_http_methods(["POST"])
def create_project_api(request):
    try:
        data = json.loads(request.body)

        construction_request = get_object_or_404(
            ConstructionRequest,
            id=data.get("request_id")
        )

        if construction_request.status != "accepted":
            return JsonResponse({
                "status": "error",
                "message": "Only accepted construction requests can be converted into projects."
            }, status=400)

        project_name = data.get("project_name", "").strip()
        project_budget = data.get("project_budget")
        start_date = data.get("start_date")
        expected_completion_date = data.get("expected_completion_date")

        if not project_name or not project_budget or not start_date or not expected_completion_date:
            return JsonResponse({
                "status": "error",
                "message": "Please provide all required project details."
            }, status=400)

        if float(project_budget) <= 0:
            return JsonResponse({
                "status": "error",
                "message": "Project budget must be greater than zero."
            }, status=400)

        if expected_completion_date < start_date:
            return JsonResponse({
                "status": "error",
                "message": "Expected completion date cannot be before the start date."
            }, status=400)

        project = Project.objects.create(
            construction_request=construction_request,
            project_name=project_name,
            project_budget=project_budget,
            start_date=start_date,
            expected_completion_date=expected_completion_date,
            description=data.get("description", ""),
            status="planning"
        )

        return JsonResponse({
            "status": "success",
            "message": "Project created successfully.",
            "project_id": project.id,
            "project_name": project.project_name
        }, status=201)

    except (json.JSONDecodeError, TypeError, ValueError):
        return JsonResponse({
            "status": "error",
            "message": "Invalid project data."
        }, status=400)

@require_http_methods(["GET"])
def construction_progress_api(request):
    project_id = request.GET.get('project_id')

    progress_records = ConstructionProgress.objects.select_related(
        'project'
    ).all()

    if project_id:
        progress_records = progress_records.filter(project_id=project_id)

    data = []

    for item in progress_records:
        data.append({
            "id": item.id,
            "project_id": item.project.id,
            "project_name": item.project.project_name,
            "stage": item.stage,
            "stage_display": item.get_stage_display(),
            "status": item.status,
            "progress_percentage": item.progress_percentage,
            "start_date": (
                item.start_date.isoformat() if item.start_date else None
            ),
            "completion_date": (
                item.completion_date.isoformat()
                if item.completion_date else None
            ),
            "notes": item.notes,
        })

    return JsonResponse({
        "status": "success",
        "total_records": len(data),
        "progress": data
    })



@csrf_exempt
@require_http_methods(["POST"])
def update_construction_progress_api(request):
    try:
        body = json.loads(request.body)

        project_id = body.get('project_id')
        stage = body.get('stage')
        status = body.get('status', 'pending')
        percentage = int(body.get('progress_percentage', 0))

        if not project_id or not stage:
            return JsonResponse({
                "status": "error",
                "message": "Project ID and stage are required."
            }, status=400)

        if stage not in dict(ConstructionProgress.STAGE_CHOICES):
            return JsonResponse({
                "status": "error",
                "message": "Invalid construction stage."
            }, status=400)

        if status not in dict(ConstructionProgress.STATUS_CHOICES):
            return JsonResponse({
                "status": "error",
                "message": "Invalid progress status."
            }, status=400)

        if percentage < 0 or percentage > 100:
            return JsonResponse({
                "status": "error",
                "message": "Progress percentage must be between 0 and 100."
            }, status=400)

        project = Project.objects.get(id=project_id)

        progress, created = ConstructionProgress.objects.update_or_create(
            project=project,
            stage=stage,
            defaults={
                'status': status,
                'progress_percentage': percentage,
                'start_date': body.get('start_date') or None,
                'completion_date': body.get('completion_date') or None,
                'notes': body.get('notes', ''),
            }
        )

        # Automatically create a progress notification
        Notification.objects.create(
            project=project,
            title="Construction Progress Updated",
            message=(
                f"The {progress.get_stage_display()} stage for "
                f"{project.project_name} has been updated to "
                f"{percentage}% progress."
            ),
            notification_type="project",
        )

        return JsonResponse({
            "status": "success",
            "message": "Construction progress saved successfully.",
            "created": created,
            "progress_id": progress.id
        })

    except Project.DoesNotExist:
        return JsonResponse({
            "status": "error",
            "message": "Project not found."
        }, status=404)

    except (ValueError, TypeError, json.JSONDecodeError):
        return JsonResponse({
            "status": "error",
            "message": "Invalid data provided."
        }, status=400)

        # Get Project Expenses
@require_http_methods(["GET"])
def project_expenses_api(request):
    project_id = request.GET.get('project_id')

    expenses = ProjectExpense.objects.select_related('project').all()

    if project_id:
        expenses = expenses.filter(project_id=project_id)

    data = []

    for item in expenses:
        data.append({
            "id": item.id,
            "project_id": item.project.id,
            "project_name": item.project.project_name,
            "expense_title": item.expense_title,
            "category": item.category,
            "category_display": item.get_category_display(),
            "amount": str(item.amount),
            "expense_date": item.expense_date.isoformat(),
            "description": item.description,
        })

    return JsonResponse({
        "status": "success",
        "total_expenses": len(data),
        "expenses": data,
    })


# Add Project Expense
@csrf_exempt
@require_http_methods(["POST"])
def add_project_expense_api(request):
    try:
        body = json.loads(request.body)

        project_id = body.get('project_id')
        expense_title = body.get('expense_title')
        category = body.get('category')
        amount = body.get('amount')
        expense_date = body.get('expense_date')
        description = body.get('description', '')

        if not all([
            project_id,
            expense_title,
            category,
            amount,
            expense_date,
        ]):
            return JsonResponse({
                "status": "error",
                "message": "All required fields must be provided.",
            }, status=400)

        if category not in dict(ProjectExpense.CATEGORY_CHOICES):
            return JsonResponse({
                "status": "error",
                "message": "Invalid expense category.",
            }, status=400)

        try:
            amount = float(amount)
        except (ValueError, TypeError):
            return JsonResponse({
                "status": "error",
                "message": "Enter a valid expense amount.",
            }, status=400)

        if amount <= 0:
            return JsonResponse({
                "status": "error",
                "message": "Expense amount must be greater than zero.",
            }, status=400)

        project = Project.objects.get(id=project_id)

        expense = ProjectExpense.objects.create(
            project=project,
            expense_title=expense_title,
            category=category,
            amount=amount,
            expense_date=expense_date,
            description=description,
        )

        return JsonResponse({
            "status": "success",
            "message": "Expense added successfully.",
            "expense_id": expense.id,
        }, status=201)

    except Project.DoesNotExist:
        return JsonResponse({
            "status": "error",
            "message": "Project not found.",
        }, status=404)

    except (ValueError, TypeError, json.JSONDecodeError):
        return JsonResponse({
            "status": "error",
            "message": "Invalid data provided.",
        }, status=400)

# Get Project Payments
@require_http_methods(["GET"])
def project_payments_api(request):
    project_id = request.GET.get('project_id')

    payments = Payment.objects.select_related('project').all()

    if project_id:
        payments = payments.filter(project_id=project_id)

    data = []

    for item in payments:
        data.append({
            "id": item.id,
            "project_id": item.project.id,
            "project_name": item.project.project_name,
            "payment_title": item.payment_title,
            "amount": str(item.amount),
            "payment_date": item.payment_date.isoformat(),
            "payment_method": item.payment_method,
            "payment_method_display": item.get_payment_method_display(),
            "transaction_id": item.transaction_id,
            "status": item.status,
            "description": item.description,
        })

    return JsonResponse({
        "status": "success",
        "total_payments": len(data),
        "payments": data,
    })

    # Add Project Payment
@csrf_exempt
@require_http_methods(["POST"])
def add_project_payment_api(request):
    try:
        body = json.loads(request.body)

        project_id = body.get('project_id')
        payment_title = body.get('payment_title')
        amount = body.get('amount')
        payment_date = body.get('payment_date')
        payment_method = body.get('payment_method')
        transaction_id = body.get('transaction_id', '')
        status = body.get('status', 'pending')
        description = body.get('description', '')

        if not all([
            project_id,
            payment_title,
            amount,
            payment_date,
            payment_method
        ]):
            return JsonResponse({
                "status": "error",
                "message": "All required fields must be provided."
            }, status=400)

        if payment_method not in dict(Payment.PAYMENT_METHOD_CHOICES):
            return JsonResponse({
                "status": "error",
                "message": "Invalid payment method."
            }, status=400)

        if status not in dict(Payment.PAYMENT_STATUS_CHOICES):
            return JsonResponse({
                "status": "error",
                "message": "Invalid payment status."
            }, status=400)

        try:
            amount = float(amount)
        except (ValueError, TypeError):
            return JsonResponse({
                "status": "error",
                "message": "Enter a valid payment amount."
            }, status=400)

        if amount <= 0:
            return JsonResponse({
                "status": "error",
                "message": "Payment amount must be greater than zero."
            }, status=400)

        project = Project.objects.get(id=project_id)

        payment = Payment.objects.create(
            project=project,
            payment_title=payment_title,
            amount=amount,
            payment_date=payment_date,
            payment_method=payment_method,
            transaction_id=transaction_id,
            status=status,
            description=description,
        )

        return JsonResponse({
            "status": "success",
            "message": "Payment added successfully.",
            "payment_id": payment.id,
        }, status=201)

    except Project.DoesNotExist:
        return JsonResponse({
            "status": "error",
            "message": "Project not found."
        }, status=404)

    except (ValueError, TypeError, json.JSONDecodeError):
        return JsonResponse({
            "status": "error",
            "message": "Invalid data provided."
        }, status=400)

# Update Project Payment Status

@csrf_exempt
@require_http_methods(["PATCH"])
def update_payment_status_api(request, payment_id):
    try:
        body = json.loads(request.body)
        new_status = body.get('status')

        if new_status not in dict(Payment.PAYMENT_STATUS_CHOICES):
            return JsonResponse({
                "status": "error",
                "message": "Invalid payment status."
            }, status=400)

        payment = Payment.objects.select_related('project').get(
            id=payment_id
        )

        old_status = payment.status

        payment.status = new_status
        payment.save()

        # Create notification only when payment becomes completed
        if old_status != "completed" and new_status == "completed":
            Notification.objects.create(
                project=payment.project,
                title="Payment Received",
                message=(
                    f"Payment of ₹{payment.amount} received for "
                    f"{payment.project.project_name}."
                ),
                notification_type="payment",
            )

        return JsonResponse({
            "status": "success",
            "message": "Payment status updated successfully.",
            "payment_id": payment.id,
            "new_status": payment.status,
        })

    except Payment.DoesNotExist:
        return JsonResponse({
            "status": "error",
            "message": "Payment not found."
        }, status=404)

    except (ValueError, TypeError, json.JSONDecodeError):
        return JsonResponse({
            "status": "error",
            "message": "Invalid data provided."
        }, status=400)

# Get Notifications
@require_http_methods(["GET"])
def notifications_api(request):
    notifications = Notification.objects.select_related(
        'project'
    ).all().order_by('-created_at')

    data = []

    for item in notifications:
        data.append({
            "id": item.id,
            "title": item.title,
            "message": item.message,
            "notification_type": item.notification_type,
            "notification_type_display": item.get_notification_type_display(),
            "project_id": item.project.id if item.project else None,
            "project_name": item.project.project_name if item.project else None,
            "is_read": item.is_read,
            "created_at": item.created_at.isoformat(),
        })

    return JsonResponse({
        "status": "success",
        "total_notifications": len(data),
        "notifications": data,
        "unread_count": sum(
            1 for item in data if not item["is_read"]
        ),
    })

# Add Notification
@csrf_exempt
@require_http_methods(["POST"])
def add_notification_api(request):
    try:
        body = json.loads(request.body)

        title = body.get('title')
        message = body.get('message')
        notification_type = body.get('notification_type', 'general')
        project_id = body.get('project_id')

        if not title or not message:
            return JsonResponse({
                "status": "error",
                "message": "Title and message are required."
            }, status=400)

        if notification_type not in dict(Notification.NOTIFICATION_TYPE_CHOICES):
            return JsonResponse({
                "status": "error",
                "message": "Invalid notification type."
            }, status=400)

        project = None

        if project_id:
            project = Project.objects.get(id=project_id)

        notification = Notification.objects.create(
            title=title,
            message=message,
            notification_type=notification_type,
            project=project,
        )

        return JsonResponse({
            "status": "success",
            "message": "Notification created successfully.",
            "notification_id": notification.id,
        }, status=201)

    except Project.DoesNotExist:
        return JsonResponse({
            "status": "error",
            "message": "Project not found."
        }, status=404)

    except (ValueError, TypeError, json.JSONDecodeError):
        return JsonResponse({
            "status": "error",
            "message": "Invalid data provided."
        }, status=400)

# Mark Notification as Read
@csrf_exempt
@require_http_methods(["PATCH"])
def mark_notification_read_api(request, notification_id):
    try:
        notification = Notification.objects.get(id=notification_id)

        notification.is_read = True
        notification.save()

        return JsonResponse({
            "status": "success",
            "message": "Notification marked as read.",
            "notification_id": notification.id,
            "is_read": notification.is_read,
        })

    except Notification.DoesNotExist:
        return JsonResponse({
            "status": "error",
            "message": "Notification not found."
        }, status=404)


# Get Company Profile
@require_http_methods(["GET"])
def company_profile_api(request):
    profile = CompanyProfile.objects.first()

    if not profile:
        return JsonResponse({
            "status": "success",
            "profile": None
        })

    return JsonResponse({
        "status": "success",
        "profile": {
            "id": profile.id,
            "company_name": profile.company_name,
            "owner_name": profile.owner_name,
            "email": profile.email,
            "phone": profile.phone,
            "address": profile.address,
            "city": profile.city,
            "state": profile.state,
            "description": profile.description,
        }
    })


# Create or Update Company Profile
@csrf_exempt
@require_http_methods(["POST"])
def update_company_profile_api(request):
    try:
        data = json.loads(request.body)

        company_name = data.get("company_name", "").strip()
        owner_name = data.get("owner_name", "").strip()

        if not company_name or not owner_name:
            return JsonResponse({
                "status": "error",
                "message": "Company name and owner name are required."
            }, status=400)

        profile = CompanyProfile.objects.first()

        if profile:
            profile.company_name = company_name
            profile.owner_name = owner_name
            profile.email = data.get("email", "")
            profile.phone = data.get("phone", "")
            profile.address = data.get("address", "")
            profile.city = data.get("city", "")
            profile.state = data.get("state", "")
            profile.description = data.get("description", "")
            profile.save()
        else:
            profile = CompanyProfile.objects.create(
                company_name=company_name,
                owner_name=owner_name,
                email=data.get("email", ""),
                phone=data.get("phone", ""),
                address=data.get("address", ""),
                city=data.get("city", ""),
                state=data.get("state", ""),
                description=data.get("description", ""),
            )

        return JsonResponse({
            "status": "success",
            "message": "Company profile saved successfully.",
            "profile_id": profile.id
        })

    except json.JSONDecodeError:
        return JsonResponse({
            "status": "error",
            "message": "Invalid JSON data."
        }, status=400)
