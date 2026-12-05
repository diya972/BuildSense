from django.db import models

# Create your models here.

from django.db import models


class ConstructionRequest(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('reviewing', 'Reviewing'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
        ('completed', 'Completed'),
    ]

    buyer_name = models.CharField(max_length=150)
    buyer_email = models.EmailField()
    buyer_phone = models.CharField(max_length=15)

    construction_location = models.CharField(max_length=255)
    property_type = models.CharField(max_length=100)

    plot_area = models.DecimalField(max_digits=10, decimal_places=2)
    construction_area = models.DecimalField(max_digits=10, decimal_places=2)

    construction_requirements = models.TextField()
    estimated_budget = models.DecimalField(max_digits=15, decimal_places=2)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.buyer_name} - {self.property_type}"

class Quotation(models.Model):

    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('sent', 'Sent'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    construction_request = models.ForeignKey(
        ConstructionRequest,
        on_delete=models.CASCADE,
        related_name='quotations'
    )

    material_cost = models.DecimalField(max_digits=15, decimal_places=2)
    labour_cost = models.DecimalField(max_digits=15, decimal_places=2)
    other_charges = models.DecimalField(max_digits=15, decimal_places=2, default=0)

    total_amount = models.DecimalField(max_digits=15, decimal_places=2)

    quotation_validity = models.DateField()
    description = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='draft'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Quotation #{self.id} - {self.construction_request.buyer_name}"


class Project(models.Model):

    STATUS_CHOICES = [
        ('planning', 'Planning'),
        ('in_progress', 'In Progress'),
        ('on_hold', 'On Hold'),
        ('completed', 'Completed'),
    ]

    construction_request = models.ForeignKey(
        ConstructionRequest,
        on_delete=models.CASCADE,
        related_name='projects'
    )

    project_name = models.CharField(max_length=200)

    project_budget = models.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    start_date = models.DateField()

    expected_completion_date = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='planning'
    )

    description = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.project_name} - {self.construction_request.buyer_name}"


class ConstructionProgress(models.Model):

    STAGE_CHOICES = [
        ('foundation', 'Foundation'),
        ('structure', 'Structure'),
        ('brickwork', 'Brickwork'),
        ('roofing', 'Roofing'),
        ('finishing', 'Finishing'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
    ]

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='progress_updates'
    )

    stage = models.CharField(
        max_length=30,
        choices=STAGE_CHOICES
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    progress_percentage = models.PositiveIntegerField(default=0)

    start_date = models.DateField(null=True, blank=True)

    completion_date = models.DateField(null=True, blank=True)

    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('project', 'stage')

    def __str__(self):
        return f"{self.project.project_name} - {self.get_stage_display()}"

class ProjectExpense(models.Model):

    CATEGORY_CHOICES = [
        ('materials', 'Materials'),
        ('labour', 'Labour'),
        ('equipment', 'Equipment'),
        ('transport', 'Transport'),
        ('other', 'Other'),
    ]

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='expenses'
    )

    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES
    )

    expense_title = models.CharField(max_length=200)

    amount = models.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    expense_date = models.DateField()

    description = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.expense_title} - ₹{self.amount}"

class Payment(models.Model):
    PAYMENT_METHOD_CHOICES = [
        ('cash', 'Cash'),
        ('upi', 'UPI'),
        ('bank_transfer', 'Bank Transfer'),
        ('cheque', 'Cheque'),
        ('card', 'Card'),
    ]

    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='payments'
    )

    payment_title = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    payment_date = models.DateField()
    payment_method = models.CharField(
        max_length=30,
        choices=PAYMENT_METHOD_CHOICES
    )
    transaction_id = models.CharField(
        max_length=100,
        blank=True
    )
    status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default='pending'
    )
    description = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.payment_title} - ₹{self.amount}"


class Notification(models.Model):

    NOTIFICATION_TYPE_CHOICES = [
        ('request', 'New Construction Request'),
        ('quotation', 'Quotation Update'),
        ('project', 'Project Update'),
        ('payment', 'Payment Update'),
        ('general', 'General'),
    ]

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='notifications',
        null=True,
        blank=True
    )

    title = models.CharField(max_length=200)
    message = models.TextField()

    notification_type = models.CharField(
        max_length=30,
        choices=NOTIFICATION_TYPE_CHOICES,
        default='general'
    )

    is_read = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class CompanyProfile(models.Model):
    company_name = models.CharField(max_length=200)
    owner_name = models.CharField(max_length=150)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=15, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.company_name
