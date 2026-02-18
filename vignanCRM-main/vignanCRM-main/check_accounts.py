import asyncio
from app.database import AsyncSessionLocal
from app.owner_database import OwnerSessionLocal
from app.models import MasterUser, AdminUser, Organization
from sqlalchemy import select
from app.config import OWNER_DATABASE_URL

async def main():
    print(f"Checking accounts... OWNER_DATABASE_URL is {'SET' if OWNER_DATABASE_URL else 'NOT SET'}")
    
    # Check Master Users
    print("\n--- Master Users ---")
    session_cls = OwnerSessionLocal if OWNER_DATABASE_URL else AsyncSessionLocal
    async with session_cls() as db:
        res = await db.execute(select(MasterUser))
        users = res.scalars().all()
        if not users:
            print("NO MASTER USERS FOUND. Please run /setup or use api_master_setup.")
        for u in users:
            print(f"ID: {u.id}, Email: {u.email}, Name: {u.name}")
            
    # Check Organizations & Admins
    print("\n--- Organizations & Admins ---")
    async with AsyncSessionLocal() as db:
        res = await db.execute(select(Organization))
        orgs = res.scalars().all()
        if not orgs:
            print("No Organizations found.")
        for o in orgs:
            print(f"Org: {o.name} (ID: {o.id}), Status: {o.status}")
            
            # Admins for this org
            ares = await db.execute(select(AdminUser).where(AdminUser.organization_id == o.id))
            admins = ares.scalars().all()
            for a in admins:
                print(f"  - Admin: {a.email} (ID: {a.id}), Role: {a.role}")

if __name__ == "__main__":
    asyncio.run(main())
