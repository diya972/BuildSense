
from django.db import models
from django.contrib.auth.models import User


# ==========================================
# 1. USER PROFILE MODEL
# ==========================================

class UserProfile(models.Model):

    ROLE_CHOICES = [
        ('buyer', 'Buyer / Homeowner'),
        ('seller', 'Seller / Property Owner'),
        ('broker', 'Broker / Real Estate Agent'),
        ('construction', 'Construction Company'),
        ('architect', 'Architect / Engineer'),
        ('admin', 'Admin'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15)

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.full_name} ({self.get_role_display()})"


# ==========================================
# 2. PROPERTY MODEL
# ==========================================

class Property(models.Model):

    PROPERTY_TYPES = [
        ('flat', 'Flat'),
        ('house', 'House'),
        ('villa', 'Villa'),
        ('plot', 'Plot'),
        ('commercial', 'Commercial'),
    ]

    PROPERTY_STATUS = [
        ('available', 'Available'),
        ('negotiation', 'Under Negotiation'),
        ('booked', 'Booked'),
        ('sold', 'Sold'),
    ]

    seller = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='properties'
    )

    title = models.CharField(max_length=200)

    property_type = models.CharField(
        max_length=20,
        choices=PROPERTY_TYPES
    )

    description = models.TextField()

    price = models.DecimalField(
        max_digits=14,
        decimal_places=2
    )

    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)

    area = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    bedrooms = models.PositiveIntegerField(default=0)
    bathrooms = models.PositiveIntegerField(default=0)

    status = models.CharField(
        max_length=20,
        choices=PROPERTY_STATUS,
        default='available'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


# ==========================================
# 3. PROPERTY IMAGE MODEL
# ==========================================

class PropertyImage(models.Model):

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name='images'
    )

    image = models.ImageField(
        upload_to='properties/'
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Image - {self.property.title}"


# ==========================================
# 4. BUYER ENQUIRY MODEL
# ==========================================

class BuyerEnquiry(models.Model):

    ENQUIRY_STATUS = [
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

    seller = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='seller_enquiries'
    )

    message = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=ENQUIRY_STATUS,
        default='pending'
    )

    seller_response = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Enquiry - {self.property.title}"
