from rest_framework.views import APIView
from rest_framework.response import Response
from django.conf import settings
from django.utils import timezone as djtimezone
from datetime import datetime, timedelta
import random
import requests
from django.shortcuts import render
from django.views import View  # Add View for HTML rendering
from .serializers import SendOTPSerializer, VerifyOTPSerializer, OTPBaseLoginSerializer
from .utils import get_client_ip

class SendOTPView(APIView):
    def post(self, request):
        serializer = SendOTPSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({"success": False, "message": serializer.errors}, status=400)

        phone = serializer.validated_data['phone']
        otp = f"{random.randint(100000, 999999)}"
        # otp = 123456  # Fixed OTP for testing
        expiry = djtimezone.now() + timedelta(minutes=5)
        
        # Get client IP
        client_ip = get_client_ip(request)

        db = settings.MONGO_DB["initReg"]
        otps = db.otps
        
        # Check constraints (e.g. rate limiting by IP could be added here)
        # For now, we store the IP with the OTP record
        
        # Remove any existing OTP for this phone (or maybe keep history but invalidate old ones?)
        # The original code deletes many.
        otps.delete_many({"phone": phone})
        
        # Store new OTP with IP
        otps.insert_one({
            "phone": phone, 
            "otp": otp, 
            "expiry": expiry, 
            "verified": False,
            "ip_address": client_ip,
            "created_at": djtimezone.now()
        })

        # Jio SMS API integration
        sms_url = "https://smsapi.jiocx.com/apggw/vignans/sms/v1/send"
        payload = {
            "username": "jiocx-vignans",
            "password": "IyJc16Jyl2U1Cyd9",
            "sender_id": "VIGNAN",
            "to": phone,
            "sms_type": "T",
            "sms_content_type": "Static",
            "body": f"Your Password is : {otp} -VFSTR",
            "dlt_entity_id": "1101385640000011255",
            "dlt_template_id": "1707160404670335483",
            "domain_id": "devcx"
        }
        
        sms_send_error = None
        try:
            sms_response = requests.post(sms_url, json=payload, timeout=10, headers={"Content-Type": "application/json"})
            print(f"SMS API status code: {sms_response.status_code}")
            print(f"SMS API response: {sms_response.text}")
            sms_response.raise_for_status()
        except Exception as e:
            sms_send_error = str(e)
            print(f"SMS sending failed: {e}")
            if not getattr(settings, 'DEBUG', False):
                return Response({"success": False, "message": f"Failed to send OTP SMS. Error: {e}"}, status=500)

        print(f"[DEBUG] OTP for {phone} is: {otp}")

        response_data = {
            "success": True,
            "message": "OTP sent"
        }
        
        if sms_send_error:
            response_data['sms_error'] = sms_send_error
        
        # Only include OTP in response during debug mode
        if getattr(settings, 'DEBUG', False):
            response_data['otp'] = otp
        
        response_data['ip_address'] = client_ip  # Return detected IP for verification

        return Response(response_data, status=200)

class OTPRegistrationView(View):
    def get(self, request):
        return render(request, 'registration.html')

class VerifyOTPView(APIView):
    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({"success": False, "message": serializer.errors}, status=400)

        phone = serializer.validated_data['phone']
        otp = serializer.validated_data['otp']
        
        client_ip = get_client_ip(request)

        db = settings.MONGO_DB["initReg"]
        otps = db.otps
        record = otps.find_one({"phone": phone, "otp": otp})
        
        if not record:
            return Response({"success": False, "message": "Invalid OTP"}, status=400)
            
        # Check if already verified
        if record.get("verified"):
            return Response({"success": False, "message": "OTP already used"}, status=400)

        # Check OTP expiry with proper timezone handling
        expiry = record.get('expiry')
        if expiry:
            current_time = djtimezone.now()
            
            # Handle different expiry datetime formats from MongoDB
            try:
                if hasattr(expiry, 'tzinfo'):
                    if expiry.tzinfo is None:
                        # Naive datetime - make it timezone-aware
                        expiry = djtimezone.make_aware(expiry)
                else:
                    # Not a datetime object - likely a timestamp or string
                    if isinstance(expiry, (int, float)):
                        expiry = djtimezone.make_aware(datetime.fromtimestamp(expiry))
                    else:
                        # Try to parse as datetime
                        expiry = djtimezone.make_aware(datetime.fromisoformat(str(expiry)))
                
                if current_time > expiry:
                    return Response({"success": False, "message": "OTP expired"}, status=400)
                    
            except Exception as e:
                # If we can't parse expiry, consider it expired for safety
                print(f"Error parsing expiry time: {e}")
                return Response({"success": False, "message": "OTP expired"}, status=400)

        # Mark as verified
        otps.update_one({"_id": record["_id"]}, {"$set": {"verified": True, "verified_at": djtimezone.now(), "verified_ip": client_ip}})

        # Optionally, mark phone as verified in users collection
        db.users.update_one({"phone": phone}, {"$set": {"phone_verified": True}})

        return Response({"success": True, "message": "OTP verified"}, status=200)

class OTPBaseLoginView(APIView):
    def post(self, request):
        serializer = OTPBaseLoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({"success": False, "message": serializer.errors}, status=400)

        phone = serializer.validated_data['phone']
        otp = serializer.validated_data['otp']
        
        client_ip = get_client_ip(request)

        db = settings.MONGO_DB["initReg"]
        otps = db.otps
        users = db.users
        
        # Verify OTP record exists and matches
        record = otps.find_one({"phone": phone, "otp": otp})
        if not record:
            return Response({"success": False, "message": "Invalid OTP"}, status=400)
            
        if record.get("verified"):
            # Check if user exists for this phone
            user = users.find_one({"phone": phone})
            if not user:
                return Response({"success": False, "message": "User not found for this phone"}, status=404)
            
            # Log login activity with IP
            db.login_logs.insert_one({
                "user_id": str(user.get("_id")) if user.get("_id") else phone, # use phone as fallback ID
                "phone": phone,
                "timestamp": datetime.utcnow(),
                "status": "success",
                "login_method": "otp",
                "ip_address": client_ip
            })
            
            # Return user info (customize as needed)
            return Response({
                "success": True,
                "message": "Login successful",
                "user": {
                    "name": user.get('name'),
                    "email": user.get('email'),
                    "phone": user.get('phone'),
                    "role": user.get('role', 'user')
                }
            }, status=200)
        else:
            return Response({"success": False, "message": "OTP not verified yet"}, status=400)
