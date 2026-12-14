from core import views
from django.contrib import admin
from django.urls import path
from core.views import home
urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.home, name='home'),
    path('broker/', views.broker_dashboard, name='broker_dashboard'),
    path('broker/enquiries/', views.buyer_enquiries, name='buyer_enquiries'),
    path('api/', views.api_home, name='api_home'),
    path('architect/', views.architect_dashboard, name='architect_dashboard'),
]
