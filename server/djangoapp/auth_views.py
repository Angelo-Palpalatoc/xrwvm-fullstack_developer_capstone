import json

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST


@require_GET
@ensure_csrf_cookie
def session_status(request):
    return JsonResponse({"userName": request.user.get_username() if request.user.is_authenticated else ""})


def json_body(request):
    try:
        body = json.loads(request.body)
    except (UnicodeDecodeError, ValueError):
        return {}
    if not isinstance(body, dict):
        return {}
    return {key: value for key, value in body.items() if isinstance(value, str)}


@require_POST
@csrf_protect
def login_user(request):
    data = json_body(request)
    username = data.get("userName", data.get("username", "")).strip()
    user = authenticate(request, username=username, password=data.get("password", ""))
    if user is None:
        return JsonResponse({"status": "Invalid username or password"}, status=401)
    login(request, user)
    return JsonResponse({"userName": user.get_username(), "status": "Authenticated"})


@require_POST
@csrf_protect
def logout_user(request):
    username = request.user.get_username() if request.user.is_authenticated else ""
    logout(request)
    return JsonResponse({"userName": username, "status": "Logged out"})


@require_POST
@csrf_protect
def register_user(request):
    data = json_body(request)
    username = data.get("userName", data.get("username", "")).strip()
    password = data.get("password", "")
    user = get_user_model()(
        username=username,
        first_name=data.get("firstName", "").strip(),
        last_name=data.get("lastName", "").strip(),
        email=data.get("email", "").strip(),
    )
    if not all((user.username, user.first_name, user.last_name, user.email, password)):
        return JsonResponse({"status": "All five fields are required"}, status=400)
    try:
        validate_email(user.email)
        user.full_clean(exclude=["password"], validate_unique=False)
        validate_password(password, user)
        user.set_password(password)
        user.save()
    except ValidationError as error:
        return JsonResponse({"status": " ".join(error.messages)}, status=400)
    except IntegrityError:
        return JsonResponse({"status": "Username already exists"}, status=409)
    login(request, user)
    return JsonResponse({"userName": user.get_username(), "status": "Authenticated"}, status=201)
