
import asyncio
import sys
from sqlalchemy import text
from app.database import engine

if sys.platform == 'win32':
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

async def main():
    try:
        async with engine.connect() as conn:
            print("--- Admin Users ---")
            result = await conn.execute(text("SELECT id, email, role, is_active FROM admin_users"))
            rows = result.fetchall()
            for r in rows:
                print(r)
            
            print("\n--- Master Users ---")
            result = await conn.execute(text("SELECT id, email, is_active FROM master_users"))
            rows = result.fetchall()
            for r in rows:
                print(r)

    except Exception as e:
        print(f"Error: {e}")
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(main())
