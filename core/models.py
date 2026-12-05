
from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):

    ROLE_CHOICES = [
        ('buyer', 'Buyer'),
        ('broker', 'Broker'),
        ('construction_company', 'Construction Company'),
        ('architect', 'Architect'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15)

    role = models.CharField(
        max_length=30,
        choices=ROLE_CHOICES
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.full_name


class Property(models.Model):

    PROPERTY_TYPE_CHOICES = [
        ('House', 'House'),
        ('Apartment', 'Apartment'),
        ('Flat', 'Flat'),
        ('Commercial', 'Commercial'),
        ('Plot', 'Plot'),
    ]

    STATUS_CHOICES = [
        ('available', 'Available'),
        ('sold', 'Sold'),
        ('rented', 'Rented'),
    ]

    broker = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='properties'
    )

    title = models.CharField(max_length=200)
    description = models.TextField()
    location = models.CharField(max_length=200)

    property_type = models.CharField(
        max_length=30,
        choices=PROPERTY_TYPE_CHOICES
    )

    price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    bedrooms = models.PositiveIntegerField(default=0)
    area = models.PositiveIntegerField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='available'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


# ==========================================
# BUYER ENQUIRY MODEL
# ==========================================

class BuyerEnquiry(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('responded', 'Responded'),
        ('closed', 'Closed'),
    ]

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name='enquiries'
    )

    buyer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='buyer_enquiries'
    )

    broker = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='broker_enquiries'
    )

    message = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    broker_response = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"Enquiry by {self.buyer.username} - {self.property.title}"



# ==========================================
# SITE VISIT BOOKING MODEL
# ==========================================

class SiteVisitBooking(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('rejected', 'Rejected'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name='site_visits'
    )

    buyer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='buyer_site_visits'
    )

    broker = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='broker_site_visits'
    )

    visit_date = models.DateField()

    visit_time = models.TimeField()

    message = models.TextField(
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    broker_response = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"Site Visit - {self.buyer.username} - {self.property.title}"
