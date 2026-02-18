
import asyncio
from sqlalchemy import text
from app.database import engine

async def add_columns():
    async with engine.begin() as conn:
        print("Checking Lead table...")
        try:
            await conn.execute(text("ALTER TABLE leads ADD COLUMN assigned_to INTEGER REFERENCES admin_users(id)"))
            print("Added assigned_to to leads.")
        except Exception as e:
            print(f"Lead table update failed (maybe column exists): {e}")

        print("Checking PaymentApplication table...")
        try:
            await conn.execute(text("ALTER TABLE payment_applications ADD COLUMN assigned_to INTEGER REFERENCES admin_users(id)"))
            print("Added assigned_to to payment_applications.")
        except Exception as e:
            print(f"PaymentApplication table update failed (maybe column exists): {e}")

if __name__ == "__main__":
    asyncio.run(add_columns())
