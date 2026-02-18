
import asyncio
from sqlalchemy import select
from app.database import AsyncSessionLocal
from app.models import Lead as LeadModel
import sys
import os

# Add project root to path
sys.path.append(os.path.join(os.getcwd(), 'vignanCRM-main', 'vignanCRM-main'))

async def check_leads():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(LeadModel).order_by(LeadModel.id.desc()).limit(5))
        leads = result.scalars().all()
        print(f"Found {len(leads)} leads:")
        for lead in leads:
            print(f"ID: {lead.id}, Name: {lead.student_name}, Phone: {lead.p_number}, Email: {lead.email}, Created: {lead.created_at}")

if __name__ == "__main__":
    try:
        asyncio.run(check_leads())
    except Exception as e:
        print(f"Error: {e}")
