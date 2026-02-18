from django.urls import path
from .views import SendOTPView, VerifyOTPView, OTPBaseLoginView, OTPRegistrationView

urlpatterns = [
    path('send-otp/', SendOTPView.as_view(), name='send_otp'),
    path('verify-otp/', VerifyOTPView.as_view(), name='verify_otp'),
    path('otpbase-login/', OTPBaseLoginView.as_view(), name='otpbase_login'),
    path('register/', OTPRegistrationView.as_view(), name='otp_register'),
]
