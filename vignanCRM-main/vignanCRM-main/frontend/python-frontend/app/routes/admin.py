"""
Admin panel routes
"""
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from app.services import (
    LeadService,
    ApplicationService,
    PaymentService,
    DashboardService,
)
from app.config import TEMPLATES_DIR
from app.utils.security import SessionManager
import logging

router = APIRouter(prefix="/admin", tags=["admin"])
templates = Jinja2Templates(directory=str(TEMPLATES_DIR))
logger = logging.getLogger(__name__)


def require_admin(func):
    """Decorator to require admin role"""
    async def wrapper(request: Request, *args, **kwargs):
        token = request.session.get("access_token")
        role = request.session.get("role")
        
        if not token or role not in ["SUPER_ADMIN", "COUNSELLOR"]:
            raise HTTPException(status_code=401, detail="Unauthorized")
        
        # Verify token
        payload = SessionManager.verify_token(token)
        if not payload or SessionManager.is_token_expired(payload):
            raise HTTPException(status_code=401, detail="Session expired")
        
        return await func(request, *args, **kwargs)
    
    return wrapper


@router.get("/dashboard", response_class=HTMLResponse)
async def dashboard(request: Request):
    """Admin dashboard"""
    try:
        token = request.session.get("access_token")
        role = request.session.get("role")
        
        if not token or role not in ["SUPER_ADMIN", "COUNSELLOR"]:
            return HTMLResponse("Unauthorized", status_code=401)
        
        # Fetch dashboard stats
        stats = await DashboardService.get_stats()
        
        return templates.TemplateResponse(
            "admin/dashboard.html",
            {
                "request": request,
                "stats": stats,
                "user_role": role,
            }
        )
    except Exception as e:
        logger.error(f"Dashboard error: {e}")
        return templates.TemplateResponse(
            "admin/error.html",
            {"request": request, "error": str(e)},
            status_code=500
        )


@router.get("/leads", response_class=HTMLResponse)
async def leads(request: Request, skip: int = 0, limit: int = 100):
    """Admin leads list"""
    try:
        token = request.session.get("access_token")
        role = request.session.get("role")
        
        if not token or role not in ["SUPER_ADMIN", "COUNSELLOR"]:
            return HTMLResponse("Unauthorized", status_code=401)
        
        leads = await LeadService.get_leads(skip, limit)
        
        return templates.TemplateResponse(
            "admin/leads.html",
            {
                "request": request,
                "leads": leads.get("leads", []),
                "user_role": role,
            }
        )
    except Exception as e:
        logger.error(f"Leads error: {e}")
        return templates.TemplateResponse(
            "admin/error.html",
            {"request": request, "error": str(e)},
            status_code=500
        )


@router.get("/leads/{lead_id}", response_class=HTMLResponse)
async def lead_details(request: Request, lead_id: str):
    """Lead details page"""
    try:
        token = request.session.get("access_token")
        role = request.session.get("role")
        
        if not token or role not in ["SUPER_ADMIN", "COUNSELLOR"]:
            return HTMLResponse("Unauthorized", status_code=401)
        
        lead = await LeadService.get_lead(lead_id)
        
        return templates.TemplateResponse(
            "admin/lead_details.html",
            {
                "request": request,
                "lead": lead,
                "user_role": role,
            }
        )
    except Exception as e:
        logger.error(f"Lead details error: {e}")
        return templates.TemplateResponse(
            "admin/error.html",
            {"request": request, "error": str(e)},
            status_code=500
        )


@router.get("/applications", response_class=HTMLResponse)
async def applications(request: Request, skip: int = 0, limit: int = 100):
    """Admin applications list"""
    try:
        token = request.session.get("access_token")
        role = request.session.get("role")
        
        if not token or role not in ["SUPER_ADMIN", "COUNSELLOR"]:
            return HTMLResponse("Unauthorized", status_code=401)
        
        applications = await ApplicationService.get_applications(skip, limit)
        
        return templates.TemplateResponse(
            "admin/applications.html",
            {
                "request": request,
                "applications": applications.get("applications", []),
                "user_role": role,
            }
        )
    except Exception as e:
        logger.error(f"Applications error: {e}")
        return templates.TemplateResponse(
            "admin/error.html",
            {"request": request, "error": str(e)},
            status_code=500
        )


@router.get("/payments", response_class=HTMLResponse)
async def payments(request: Request, skip: int = 0, limit: int = 100):
    """Admin payments list"""
    try:
        token = request.session.get("access_token")
        role = request.session.get("role")
        
        if not token or role not in ["SUPER_ADMIN", "COUNSELLOR"]:
            return HTMLResponse("Unauthorized", status_code=401)
        
        payments = await PaymentService.get_payments(skip, limit)
        
        return templates.TemplateResponse(
            "admin/payments.html",
            {
                "request": request,
                "payments": payments.get("payments", []),
                "user_role": role,
            }
        )
    except Exception as e:
        logger.error(f"Payments error: {e}")
        return templates.TemplateResponse(
            "admin/error.html",
            {"request": request, "error": str(e)},
            status_code=500
        )
