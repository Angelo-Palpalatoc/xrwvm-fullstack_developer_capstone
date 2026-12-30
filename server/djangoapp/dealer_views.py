from datetime import date

import requests
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_GET, require_POST

from .auth_views import json_body
from .models import CarModel
from .restapis import analyze_review_sentiments, get_request, post_review


def proxy_data(endpoint, key):
    try:
        return JsonResponse({"status": 200, key: get_request(endpoint)})
    except (requests.RequestException, ValueError):
        return JsonResponse({"status": 502, "error": "The dealership service is unavailable."}, status=502)


@require_GET
def dealers(request, state=None):
    if state and (len(state) > 40 or not state.replace(" ", "").isalpha()):
        return JsonResponse({"status": 400, "error": "Enter a state name or code."}, status=400)
    suffix = "" if not state or state.casefold() == "all" else "/" + state
    return proxy_data("fetchDealers" + suffix, "dealers")


@require_GET
def dealer(request, dealer_id):
    return proxy_data(f"fetchDealer/{dealer_id}", "dealer")


@require_GET
def reviews(request, dealer_id):
    try:
        records = get_request(f"fetchReviews/dealer/{dealer_id}")
    except (requests.RequestException, ValueError):
        return JsonResponse({"status": 502, "error": "Reviews are temporarily unavailable."}, status=502)
    for record in records:
        try:
            record.update(analyze_review_sentiments(record["review"]))
        except (requests.RequestException, ValueError):
            continue
    return JsonResponse({"status": 200, "reviews": records})


@require_GET
def cars(request):
    rows = CarModel.objects.select_related("make").order_by("make__name", "name", "year")
    return JsonResponse({"CarModels": [
        {"id": car.pk, "CarMake": car.make.name, "CarModel": car.name, "CarYear": car.year}
        for car in rows
    ]})


@require_GET
def analyze(request, text):
    try:
        return JsonResponse(analyze_review_sentiments(text))
    except (requests.RequestException, ValueError):
        return JsonResponse({"status": 502, "error": "Sentiment analysis is unavailable."}, status=502)


@require_POST
@csrf_protect
def add_review(request):
    if not request.user.is_authenticated:
        return JsonResponse({"status": 401, "error": "Sign in to post a review."}, status=401)
    data = json_body(request)
    review = data.get("review", "").strip()
    try:
        dealer_id = int(data["dealership"])
        car = CarModel.objects.select_related("make").get(pk=int(data["car_id"]))
        purchase_date = date.fromisoformat(data["purchase_date"])
        if dealer_id < 1 or not review or len(review) > 2000 or purchase_date > date.today():
            raise ValueError
    except (KeyError, ValueError, CarModel.DoesNotExist):
        return JsonResponse({"status": 400, "error": "Select a valid dealer, car, and date and enter a review."}, status=400)
    try:
        if not get_request(f"fetchDealer/{dealer_id}"):
            return JsonResponse({"status": 404, "error": "Dealer not found."}, status=404)
        stored = post_review({
            "name": request.user.get_full_name() or request.user.get_username(),
            "dealership": dealer_id, "review": review, "purchase": True,
            "purchase_date": purchase_date.isoformat(), "car_make": car.make.name,
            "car_model": car.name, "car_year": car.year,
        })
    except (requests.RequestException, ValueError):
        return JsonResponse({"status": 502, "error": "The review could not be saved. Try again."}, status=502)
    return JsonResponse({"status": 200, "review": stored}, status=201)
