
from django.contrib import admin
from .models import ConstructionRequest, Quotation, Project, ConstructionProgress, ProjectExpense, Payment, Notification, CompanyProfile


@admin.register(ConstructionRequest)
class ConstructionRequestAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'buyer_name',
        'buyer_email',
        'property_type',
        'estimated_budget',
        'status',
        'created_at',
    )

    list_filter = ('status', 'property_type', 'created_at')

    search_fields = (
        'buyer_name',
        'buyer_email',
        'construction_location',
    )

    ordering = ('-created_at',)


@admin.register(Quotation)
class QuotationAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'construction_request',
        'material_cost',
        'labour_cost',
        'other_charges',
        'total_amount',
        'quotation_validity',
        'status',
        'created_at',
    )

    list_filter = (
        'status',
        'quotation_validity',
        'created_at',
    )

    search_fields = (
        'construction_request__buyer_name',
        'construction_request__buyer_email',
    )

    ordering = ('-created_at',)


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'project_name',
        'construction_request',
        'project_budget',
        'start_date',
        'expected_completion_date',
        'status',
        'created_at',
    )

    list_filter = (
        'status',
        'start_date',
        'expected_completion_date',
    )

    search_fields = (
        'project_name',
        'construction_request__buyer_name',
    )

    ordering = ('-created_at',)


@admin.register(ConstructionProgress)
class ConstructionProgressAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'project',
        'stage',
        'status',
        'progress_percentage',
        'start_date',
        'completion_date',
        'updated_at',
    )

    list_filter = ('stage', 'status')

    search_fields = (
        'project__project_name',
        'project__construction_request__buyer_name',
    )

    ordering = ('project', 'stage')


@admin.register(ProjectExpense)
class ProjectExpenseAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'project',
        'expense_title',
        'category',
        'amount',
        'expense_date',
        'created_at',
    )

    list_filter = (
        'category',
        'expense_date',
    )

    search_fields = (
        'expense_title',
        'project__project_name',
        'project__construction_request__buyer_name',
    )

    ordering = ('-expense_date',)


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'project',
        'payment_title',
        'amount',
        'payment_date',
        'payment_method',
        'status',
        'created_at',
    )

    list_filter = (
        'payment_method',
        'status',
        'payment_date',
    )

    search_fields = (
        'payment_title',
        'transaction_id',
        'project__project_name',
        'project__construction_request__buyer_name',
    )

    ordering = ('-payment_date',)

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'title',
        'notification_type',
        'project',
        'is_read',
        'created_at',
    )

    list_filter = (
        'notification_type',
        'is_read',
        'created_at',
    )

    search_fields = (
        'title',
        'message',
        'project__project_name',
    )

    ordering = ('-created_at',)

@admin.register(CompanyProfile)
class CompanyProfileAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'company_name',
        'owner_name',
        'email',
        'phone',
        'city',
        'state',
    )

    search_fields = (
        'company_name',
        'owner_name',
        'email',
        'phone',
    )

    ordering = ('-created_at',)