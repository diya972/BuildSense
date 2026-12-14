from django.shortcuts import render
from django.http import JsonResponse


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


def architect_dashboard(request):
    return render(request, 'Architect/dashboard.html')