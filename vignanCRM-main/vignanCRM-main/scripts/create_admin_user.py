import sys
import os
import asyncio
from sqlalchemy import select

# Add parent directory to path so we can import app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import AsyncSessionLocal
from app.models import Organization, AdminUser
from app.auth import hash_password

async def create_bulk_telecallers():
    async with AsyncSessionLocal() as session:
        # 1. Ensure Organization Exists
        print("Checking for Organization...")
        result = await session.execute(select(Organization).where(Organization.official_email == "admin@vignan.test"))
        org = result.scalar_one_or_none()
        
        if not org:
            print("Creating Organization...")
            org = Organization(
                name="Vignan University",
                official_email="admin@vignan.test",
                domain="vignan.test",
                status="active"
            )
            session.add(org)
            await session.flush()
            print(f"Organization created with ID: {org.id}")
        else:
            print(f"Organization found with ID: {org.id}")
            
        # 2. Bulk Create Telecallers
        print("Creating Bulk Telecallers...")
        
        telecallers_data = [
            {"email": "telecaller1@vignan.test", "name": "Telecaller One"},
            {"email": "telecaller2@vignan.test", "name": "Telecaller Two"},
            {"email": "telecaller3@vignan.test", "name": "Telecaller Three"},
            {"email": "telecaller4@vignan.test", "name": "Telecaller Four"},
            {"email": "telecaller5@vignan.test", "name": "Telecaller Five"},
        ]
        
        base_password = "TelecallerPass123"
        hashed_pwd = hash_password(base_password)
        
        created_count = 0
        for t_data in telecallers_data:
            # Check if user exists
            result = await session.execute(select(AdminUser).where(AdminUser.email == t_data["email"]))
            existing_user = result.scalar_one_or_none()
            
            if not existing_user:
                new_user = AdminUser(
                    organization_id=org.id,
                    email=t_data["email"],
                    password_hash=hashed_pwd,
                    name=t_data["name"],
                    role="COUNSELLOR", # Role for telecallers
                    is_active=True
                )
                session.add(new_user)
                created_count += 1
                print(f"Created: {t_data['email']}")
            else:
                print(f"Skipped (already exists): {t_data['email']}")
        
        if created_count > 0:
            await session.commit()
            print(f"\nSuccessfully created {created_count} telecallers.")
            print(f"Default Password: {base_password}")
        else:
            print("\nNo new telecallers were created.")

if __name__ == "__main__":
    if os.name == 'nt':
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(create_bulk_telecallers())
