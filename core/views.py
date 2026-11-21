
from django.shortcuts import render

def home(request):
    return render(request, 'home.html')

def broker_dashboard(request):
    return render(request, 'Broker/dashboard.html')

def buyer_enquiries(request):
    return render(request, 'Broker/enquiries.html')
