# Uncomment the imports before you add the code
# from django.urls import path
from django.conf.urls.static import static
from django.conf import settings
# from . import views

app_name = 'djangoapp'
from django.urls import path
from . import auth_views, dealer_views

urlpatterns = [
    path("session", auth_views.session_status, name="session"),
    path("login", auth_views.login_user, name="login"),
    path("logout", auth_views.logout_user, name="logout"),
    path("registration", auth_views.register_user, name="registration"),
    path("get_dealers", dealer_views.dealers, name="get-dealers"),
    path("get_dealers/<str:state>", dealer_views.dealers, name="get-dealers-by-state"),
    path("dealer/<int:dealer_id>", dealer_views.dealer, name="get-dealer"),
    path("reviews/dealer/<int:dealer_id>", dealer_views.reviews, name="get-dealer-reviews"),
    path("get_cars", dealer_views.cars, name="get-cars"),
    path("analyze/<path:text>", dealer_views.analyze, name="analyze-review"),
    path("add_review", dealer_views.add_review, name="add-review"),
    # # path for registration

    # path for login
    # path(route='login', view=views.login_user, name='login'),

    # path for dealer reviews view

    # path for add a review view

] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
