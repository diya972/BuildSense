
import json
from decimal import Decimal, InvalidOperation

from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods, require_GET

from .models import UserProfile, Property, BuyerEnquiry, SiteVisitBooking
from django.utils import timezone


def home(request):
    return JsonResponse({
        'message': 'Welcome to BuildSense API!'
    })


# ==========================================
# USER REGISTRATION
# ==========================================

@csrf_exempt
@require_http_methods(["POST"])
def register_user(request):
    try:
        data = json.loads(request.body)

        # Accept frontend field names and common alternatives
        full_name = (
            data.get('full_name') or data.get('name') or ''
        ).strip()

        email = (
            data.get('email') or data.get('username') or ''
        ).strip().lower()

        phone = (
            data.get('phone') or data.get('contact_number') or ''
        ).strip()

        password = data.get('password') or ''
        role = (data.get('role') or '').strip().lower()

        # Validate all required fields
        if not all([full_name, email, phone, password, role]):
            return JsonResponse({
                'status': 'error',
                'message': 'All fields are required.'
            }, status=400)

        # Validate role
        allowed_roles = [
            'buyer',
            'broker',
            'construction_company',
            'architect'
        ]

        if role not in allowed_roles:
            return JsonResponse({
                'status': 'error',
                'message': 'Invalid role selected.'
            }, status=400)

        # Check whether email already exists
        if User.objects.filter(username=email).exists():
            return JsonResponse({
                'status': 'error',
                'message': 'An account with this email already exists.'
            }, status=400)

        if User.objects.filter(email=email).exists():
            return JsonResponse({
                'status': 'error',
                'message': 'An account with this email already exists.'
            }, status=400)

        # Create Django user
        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=full_name
        )

        # Create user profile
        UserProfile.objects.create(
            user=user,
            full_name=full_name,
            phone=phone,
            role=role
        )

        return JsonResponse({
            'status': 'success',
            'message': 'Registration successful!',
            'user': {
                'id': user.id,
                'email': user.email,
                'full_name': full_name,
                'role': role
            }
        }, status=201)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# USER LOGIN
# ==========================================

@csrf_exempt
@require_http_methods(["POST"])
def login_user(request):
    try:
        data = json.loads(request.body)

        email = (
            data.get('email') or data.get('username') or ''
        ).strip().lower()

        password = data.get('password') or ''

        if not email or not password:
            return JsonResponse({
                'status': 'error',
                'message': 'Email and password are required.'
            }, status=400)

        user = authenticate(
            request,
            username=email,
            password=password
        )

        if user is None:
            return JsonResponse({
                'status': 'error',
                'message': 'Invalid email or password.'
            }, status=401)

        try:
            profile = UserProfile.objects.get(user=user)
        except UserProfile.DoesNotExist:
            return JsonResponse({
                'status': 'error',
                'message': 'User profile not found.'
            }, status=404)

        return JsonResponse({
            'status': 'success',
            'message': 'Login successful!',
            'user': {
                'id': user.id,
                'email': user.email,
                'full_name': profile.full_name,
                'role': profile.role
            }
        })

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# PROPERTY SEARCH
# ==========================================

@require_GET
def search_properties(request):
    try:
        properties = Property.objects.filter(
            status='available'
        )

        location = request.GET.get('location', '').strip()
        property_type = request.GET.get('propertyType', '').strip()
        bedrooms = request.GET.get('bedrooms', '').strip()

        min_price = request.GET.get('minPrice', '').strip()
        max_price = request.GET.get('maxPrice', '').strip()

        min_area = request.GET.get('minArea', '').strip()
        max_area = request.GET.get('maxArea', '').strip()

        if location:
            properties = properties.filter(
                location__icontains=location
            )

        if property_type:
            properties = properties.filter(
                property_type__iexact=property_type
            )

        if bedrooms:
            properties = properties.filter(
                bedrooms=int(bedrooms)
            )

        if min_price:
            properties = properties.filter(
                price__gte=Decimal(min_price)
            )

        if max_price:
            properties = properties.filter(
                price__lte=Decimal(max_price)
            )

        if min_area:
            properties = properties.filter(
                area__gte=int(min_area)
            )

        if max_area:
            properties = properties.filter(
                area__lte=int(max_area)
            )

        property_list = []

        for property in properties:
            property_list.append({
                'id': property.id,
                'title': property.title,
                'description': property.description,
                'location': property.location,
                'property_type': property.property_type,
                'price': str(property.price),
                'bedrooms': property.bedrooms,
                'area': property.area,
                'status': property.status,
                'created_at': property.created_at.strftime(
                    '%Y-%m-%d %H:%M:%S'
                )
            })

        return JsonResponse({
            'status': 'success',
            'count': len(property_list),
            'properties': property_list
        })

    except (ValueError, InvalidOperation):
        return JsonResponse({
            'status': 'error',
            'message': 'Please enter valid search filter values.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# ADD NEW PROPERTY
# ==========================================

@csrf_exempt
@require_http_methods(["POST"])
def add_property(request):
    try:
        data = json.loads(request.body)

        broker_id = data.get('broker_id')
        title = data.get('title', '').strip()
        description = data.get('description', '').strip()
        location = data.get('location', '').strip()
        property_type = data.get('property_type', '').strip()
        price = data.get('price')
        bedrooms = data.get('bedrooms', 0)
        area = data.get('area')

        if not all([
            broker_id, title, description, location,
            property_type, price, area
        ]):
            return JsonResponse({
                'status': 'error',
                'message': 'Please fill in all required fields.'
            }, status=400)

        broker = User.objects.get(
            id=broker_id,
            profile__role='broker'
        )

        property_obj = Property.objects.create(
            broker=broker,
            title=title,
            description=description,
            location=location,
            property_type=property_type,
            price=Decimal(str(price)),
            bedrooms=int(bedrooms),
            area=int(area)
        )

        return JsonResponse({
            'status': 'success',
            'message': 'Property added successfully!',
            'property_id': property_obj.id
        }, status=201)

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Broker account not found.'
        }, status=404)

    except (ValueError, InvalidOperation):
        return JsonResponse({
            'status': 'error',
            'message': 'Please enter valid property details.'
        }, status=400)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# MY PROPERTY LISTINGS
# ==========================================

@require_GET
def my_property_listings(request):
    try:
        broker_id = request.GET.get('broker_id')

        if not broker_id:
            return JsonResponse({
                'status': 'error',
                'message': 'Broker ID is required.'
            }, status=400)

        broker = User.objects.get(
            id=broker_id,
            profile__role='broker'
        )

        properties = Property.objects.filter(
            broker=broker
        ).order_by('-created_at')

        property_list = []

        for property in properties:
            property_list.append({
                'id': property.id,
                'title': property.title,
                'description': property.description,
                'location': property.location,
                'property_type': property.property_type,
                'price': str(property.price),
                'bedrooms': property.bedrooms,
                'area': property.area,
                'status': property.status,
                'created_at': property.created_at.strftime(
                    '%Y-%m-%d %H:%M:%S'
                )
            })

        return JsonResponse({
            'status': 'success',
            'count': len(property_list),
            'properties': property_list
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Broker account not found.'
        }, status=404)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# EDIT PROPERTY
# ==========================================

@csrf_exempt
@require_http_methods(["PUT"])
def edit_property(request, property_id):
    try:
        data = json.loads(request.body)

        broker_id = data.get('broker_id')

        if not broker_id:
            return JsonResponse({
                'status': 'error',
                'message': 'Broker ID is required.'
            }, status=400)

        broker = User.objects.get(
            id=broker_id,
            profile__role='broker'
        )

        property_obj = Property.objects.get(
            id=property_id,
            broker=broker
        )

        title = data.get('title', '').strip()
        description = data.get('description', '').strip()
        location = data.get('location', '').strip()
        property_type = data.get('property_type', '').strip()

        if not all([title, description, location, property_type]):
            return JsonResponse({
                'status': 'error',
                'message': 'Please fill in all required fields.'
            }, status=400)

        price = Decimal(str(data.get('price')))
        bedrooms = int(data.get('bedrooms'))
        area = int(data.get('area'))

        if price <= 0 or bedrooms < 0 or area <= 0:
            return JsonResponse({
                'status': 'error',
                'message': 'Please enter valid property values.'
            }, status=400)

        property_obj.title = title
        property_obj.description = description
        property_obj.location = location
        property_obj.property_type = property_type
        property_obj.price = price
        property_obj.bedrooms = bedrooms
        property_obj.area = area

        property_obj.save()

        return JsonResponse({
            'status': 'success',
            'message': 'Property updated successfully!'
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Broker account not found.'
        }, status=404)

    except Property.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Property not found or you do not own it.'
        }, status=404)

    except (ValueError, InvalidOperation, TypeError):
        return JsonResponse({
            'status': 'error',
            'message': 'Please enter valid property details.'
        }, status=400)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)



# ==========================================
# DELETE PROPERTY
# ==========================================

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_property(request, property_id):
    try:
        data = json.loads(request.body)

        broker_id = data.get('broker_id')

        if not broker_id:
            return JsonResponse({
                'status': 'error',
                'message': 'Broker ID is required.'
            }, status=400)

        broker = User.objects.get(
            id=broker_id,
            profile__role='broker'
        )

        property_obj = Property.objects.get(
            id=property_id,
            broker=broker
        )

        property_obj.delete()

        return JsonResponse({
            'status': 'success',
            'message': 'Property deleted successfully!'
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Broker account not found.'
        }, status=404)

    except Property.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Property not found or you do not own it.'
        }, status=404)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# UPDATE PROPERTY STATUS
# ==========================================

@csrf_exempt
@require_http_methods(["PATCH"])
def update_property_status(request, property_id):
    try:
        data = json.loads(request.body)

        broker_id = data.get('broker_id')
        new_status = data.get('status', '').strip().lower()

        if not broker_id:
            return JsonResponse({
                'status': 'error',
                'message': 'Broker ID is required.'
            }, status=400)

        allowed_statuses = ['available', 'sold', 'rented']

        if new_status not in allowed_statuses:
            return JsonResponse({
                'status': 'error',
                'message': 'Invalid property status.'
            }, status=400)

        broker = User.objects.get(
            id=broker_id,
            profile__role='broker'
        )

        property_obj = Property.objects.get(
            id=property_id,
            broker=broker
        )

        property_obj.status = new_status
        property_obj.save(update_fields=['status'])

        return JsonResponse({
            'status': 'success',
            'message': 'Property status updated successfully!',
            'property_status': property_obj.status
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Broker account not found.'
        }, status=404)

    except Property.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Property not found or you do not own it.'
        }, status=404)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# SUBMIT BUYER ENQUIRY
# ==========================================

@csrf_exempt
@require_http_methods(["POST"])
def submit_buyer_enquiry(request):
    try:
        data = json.loads(request.body)

        buyer_id = data.get('buyer_id')
        property_id = data.get('property_id')
        message = data.get('message', '').strip()

        if not buyer_id or not property_id or not message:
            return JsonResponse({
                'status': 'error',
                'message': 'All fields are required.'
            }, status=400)

        buyer = User.objects.get(
            id=buyer_id,
            profile__role='buyer'
        )

        property_obj = Property.objects.get(
            id=property_id,
            status='available'
        )

        if property_obj.broker_id == buyer.id:
            return JsonResponse({
                'status': 'error',
                'message': 'You cannot enquire about your own property.'
            }, status=400)

        enquiry = BuyerEnquiry.objects.create(
            property=property_obj,
            buyer=buyer,
            broker=property_obj.broker,
            message=message
        )

        return JsonResponse({
            'status': 'success',
            'message': 'Enquiry submitted successfully!',
            'enquiry_id': enquiry.id
        }, status=201)

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Buyer account not found.'
        }, status=404)

    except Property.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Available property not found.'
        }, status=404)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# GET BROKER ENQUIRIES
# ==========================================

@require_GET
def get_broker_enquiries(request):
    try:
        broker_id = request.GET.get('broker_id')

        if not broker_id:
            return JsonResponse({
                'status': 'error',
                'message': 'Broker ID is required.'
            }, status=400)

        broker = User.objects.get(
            id=broker_id,
            profile__role='broker'
        )

        enquiries = BuyerEnquiry.objects.filter(
            broker=broker
        ).select_related(
            'property',
            'buyer',
            'buyer__profile'
        ).order_by('-created_at')

        enquiry_list = []

        for enquiry in enquiries:
            buyer_name = enquiry.buyer.username
            buyer_phone = ''

            if hasattr(enquiry.buyer, 'profile'):
                buyer_name = enquiry.buyer.profile.full_name
                buyer_phone = enquiry.buyer.profile.phone

            enquiry_list.append({
                'id': enquiry.id,
                'property_id': enquiry.property.id,
                'property_title': enquiry.property.title,
                'buyer_name': buyer_name,
                'buyer_email': enquiry.buyer.email,
                'buyer_phone': buyer_phone,
                'message': enquiry.message,
                'status': enquiry.status,
                'broker_response': enquiry.broker_response,
                'created_at': enquiry.created_at.isoformat(),
            })

        return JsonResponse({
            'status': 'success',
            'enquiries': enquiry_list
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Broker account not found.'
        }, status=404)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# BROKER REPLY TO BUYER ENQUIRY
# ==========================================

@csrf_exempt
@require_http_methods(["POST"])
def respond_to_buyer_enquiry(request, enquiry_id):
    try:
        data = json.loads(request.body)

        broker_id = data.get('broker_id')
        response_message = data.get('broker_response', '').strip()

        if not broker_id or not response_message:
            return JsonResponse({
                'status': 'error',
                'message': 'Broker ID and response are required.'
            }, status=400)

        broker = User.objects.get(
            id=broker_id,
            profile__role='broker'
        )

        enquiry = BuyerEnquiry.objects.get(
            id=enquiry_id,
            broker=broker
        )

        enquiry.broker_response = response_message
        enquiry.status = 'responded'
        enquiry.save()

        return JsonResponse({
            'status': 'success',
            'message': 'Reply submitted successfully!',
            'enquiry_id': enquiry.id,
            'broker_response': enquiry.broker_response,
            'status_value': enquiry.status
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Broker account not found.'
        }, status=404)

    except BuyerEnquiry.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Enquiry not found.'
        }, status=404)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# GET BUYER ENQUIRIES
# ==========================================

@require_GET
def get_buyer_enquiries(request):
    try:
        buyer_id = request.GET.get('buyer_id')

        if not buyer_id:
            return JsonResponse({
                'status': 'error',
                'message': 'Buyer ID is required.'
            }, status=400)

        buyer = User.objects.get(
            id=buyer_id,
            profile__role='buyer'
        )

        enquiries = BuyerEnquiry.objects.filter(
            buyer=buyer
        ).select_related(
            'property',
            'broker',
            'broker__profile'
        ).order_by('-created_at')

        enquiry_list = []

        for enquiry in enquiries:
            broker_name = enquiry.broker.username
            broker_email = enquiry.broker.email

            if hasattr(enquiry.broker, 'profile'):
                broker_name = enquiry.broker.profile.full_name

            enquiry_list.append({
                'id': enquiry.id,
                'property_id': enquiry.property.id,
                'property_title': enquiry.property.title,
                'property_location': enquiry.property.location,
                'broker_name': broker_name,
                'broker_email': broker_email,
                'message': enquiry.message,
                'status': enquiry.status,
                'broker_response': enquiry.broker_response or '',
                'created_at': enquiry.created_at.isoformat(),
                'updated_at': enquiry.updated_at.isoformat(),
            })

        return JsonResponse({
            'status': 'success',
            'count': len(enquiry_list),
            'enquiries': enquiry_list
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Buyer account not found.'
        }, status=404)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)



# ==========================================
# SUBMIT SITE VISIT BOOKING
# ==========================================

@csrf_exempt
@require_http_methods(["POST"])
def submit_site_visit(request):
    try:
        data = json.loads(request.body)

        buyer_id = data.get('buyer_id')
        property_id = data.get('property_id')
        visit_date = data.get('visit_date')
        visit_time = data.get('visit_time')
        message = data.get('message', '').strip()

        if not all([buyer_id, property_id, visit_date, visit_time]):
            return JsonResponse({
                'status': 'error',
                'message': 'Buyer, property, date and time are required.'
            }, status=400)

        buyer = User.objects.get(
            id=buyer_id,
            profile__role='buyer'
        )

        property_obj = Property.objects.get(
            id=property_id,
            status='available'
        )

        if property_obj.broker_id == buyer.id:
            return JsonResponse({
                'status': 'error',
                'message': 'You cannot book a visit to your own property.'
            }, status=400)

        from datetime import date, time

        selected_date = date.fromisoformat(visit_date)
        selected_time = time.fromisoformat(visit_time)

        if selected_date < timezone.localdate():
            return JsonResponse({
                'status': 'error',
                'message': 'Please select today or a future date.'
            }, status=400)

        if (
            selected_date == timezone.localdate()
            and selected_time <= timezone.localtime().time()
        ):
            return JsonResponse({
                'status': 'error',
                'message': 'Please select a future time.'
            }, status=400)

        booking = SiteVisitBooking.objects.create(
            property=property_obj,
            buyer=buyer,
            broker=property_obj.broker,
            visit_date=selected_date,
            visit_time=selected_time,
            message=message
        )

        return JsonResponse({
            'status': 'success',
            'message': 'Site visit request submitted successfully!',
            'booking_id': booking.id
        }, status=201)

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Buyer account not found.'
        }, status=404)

    except Property.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Available property not found.'
        }, status=404)

    except (ValueError, TypeError):
        return JsonResponse({
            'status': 'error',
            'message': 'Please enter a valid visit date and time.'
        }, status=400)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)



# ==========================================
# GET BROKER SITE VISIT REQUESTS
# ==========================================

@require_GET
def get_broker_site_visits(request):
    try:
        broker_id = request.GET.get('broker_id')

        if not broker_id:
            return JsonResponse({
                'status': 'error',
                'message': 'Broker ID is required.'
            }, status=400)

        broker = User.objects.get(
            id=broker_id,
            profile__role='broker'
        )

        bookings = SiteVisitBooking.objects.filter(
            broker=broker
        ).select_related(
            'property',
            'buyer',
            'buyer__profile'
        ).order_by('-created_at')

        booking_list = []

        for booking in bookings:
            buyer_name = booking.buyer.username
            buyer_phone = ''

            if hasattr(booking.buyer, 'profile'):
                buyer_name = booking.buyer.profile.full_name
                buyer_phone = booking.buyer.profile.phone

            booking_list.append({
                'id': booking.id,
                'property_id': booking.property.id,
                'property_title': booking.property.title,
                'property_location': booking.property.location,
                'buyer_name': buyer_name,
                'buyer_email': booking.buyer.email,
                'buyer_phone': buyer_phone,
                'visit_date': booking.visit_date.isoformat(),
                'visit_time': booking.visit_time.strftime('%H:%M'),
                'message': booking.message or '',
                'status': booking.status,
                'broker_response': booking.broker_response or '',
                'created_at': booking.created_at.isoformat()
            })

        return JsonResponse({
            'status': 'success',
            'count': len(booking_list),
            'bookings': booking_list
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Broker account not found.'
        }, status=404)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# BROKER UPDATE SITE VISIT STATUS
# ==========================================

@csrf_exempt
@require_http_methods(["POST"])
def update_site_visit_status(request, booking_id):
    try:
        data = json.loads(request.body)

        broker_id = data.get('broker_id')
        new_status = data.get('status', '').strip().lower()
        response_message = data.get('broker_response', '').strip()

        if not broker_id or not new_status:
            return JsonResponse({
                'status': 'error',
                'message': 'Broker ID and booking status are required.'
            }, status=400)

        allowed_statuses = ['confirmed', 'rejected', 'completed']

        if new_status not in allowed_statuses:
            return JsonResponse({
                'status': 'error',
                'message': 'Invalid booking status.'
            }, status=400)

        broker = User.objects.get(
            id=broker_id,
            profile__role='broker'
        )

        booking = SiteVisitBooking.objects.get(
            id=booking_id,
            broker=broker
        )

        if booking.status in ['cancelled', 'completed']:
            return JsonResponse({
                'status': 'error',
                'message': 'This booking can no longer be updated.'
            }, status=400)

        booking.status = new_status
        booking.broker_response = response_message
        booking.save()

        return JsonResponse({
            'status': 'success',
            'message': 'Site visit booking updated successfully!',
            'booking_id': booking.id,
            'status_value': booking.status,
            'broker_response': booking.broker_response
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Broker account not found.'
        }, status=404)

    except SiteVisitBooking.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Site visit booking not found.'
        }, status=404)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)



# ==========================================
# BUYER CANCEL SITE VISIT BOOKING
# ==========================================

@csrf_exempt
@require_http_methods(["POST"])
def cancel_site_visit(request, booking_id):
    try:
        data = json.loads(request.body)
        buyer_id = data.get('buyer_id')

        if not buyer_id:
            return JsonResponse({
                'status': 'error',
                'message': 'Buyer ID is required.'
            }, status=400)

        buyer = User.objects.get(
            id=buyer_id,
            profile__role='buyer'
        )

        booking = SiteVisitBooking.objects.get(
            id=booking_id,
            buyer=buyer
        )

        if booking.status not in ['pending', 'confirmed']:
            return JsonResponse({
                'status': 'error',
                'message': 'This booking cannot be cancelled.'
            }, status=400)

        booking.status = 'cancelled'
        booking.save(update_fields=['status', 'updated_at'])

        return JsonResponse({
            'status': 'success',
            'message': 'Site visit booking cancelled successfully!',
            'booking_id': booking.id,
            'status_value': booking.status
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Buyer account not found.'
        }, status=404)

    except SiteVisitBooking.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Booking not found or does not belong to this buyer.'
        }, status=404)

    except json.JSONDecodeError:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid request data.'
        }, status=400)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)


# ==========================================
# GET BUYER SITE VISIT BOOKINGS
# ==========================================

@require_GET
def get_buyer_site_visits(request):
    try:
        buyer_id = request.GET.get('buyer_id')

        if not buyer_id:
            return JsonResponse({
                'status': 'error',
                'message': 'Buyer ID is required.'
            }, status=400)

        buyer = User.objects.get(
            id=buyer_id,
            profile__role='buyer'
        )

        bookings = SiteVisitBooking.objects.filter(
            buyer=buyer
        ).select_related(
            'property',
            'broker',
            'broker__profile'
        ).order_by('-created_at')

        booking_list = []

        for booking in bookings:
            broker_name = booking.broker.username

            if hasattr(booking.broker, 'profile'):
                broker_name = booking.broker.profile.full_name

            booking_list.append({
                'id': booking.id,
                'property_id': booking.property.id,
                'property_title': booking.property.title,
                'property_location': booking.property.location,
                'broker_name': broker_name,
                'broker_email': booking.broker.email,
                'visit_date': booking.visit_date.isoformat(),
                'visit_time': booking.visit_time.strftime('%H:%M'),
                'message': booking.message or '',
                'status': booking.status,
                'broker_response': booking.broker_response or '',
                'created_at': booking.created_at.isoformat()
            })

        return JsonResponse({
            'status': 'success',
            'count': len(booking_list),
            'bookings': booking_list
        })

    except User.DoesNotExist:
        return JsonResponse({
            'status': 'error',
            'message': 'Buyer account not found.'
        }, status=404)

    except Exception as e:
        return JsonResponse({
            'status': 'error',
            'message': str(e)
        }, status=500)

