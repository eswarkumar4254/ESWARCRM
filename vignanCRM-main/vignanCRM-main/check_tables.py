
import asyncio
import sys
from sqlalchemy import text
from app.database import engine

if sys.platform == 'win32':
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

async def main():
    try:
        async with engine.connect() as conn:
            # Check for tables
            result = await conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"))
            tables = [bg[0] for bg in result.fetchall()]
            print("Tables:", tables)

            if "admin_users" in tables:
                print("\n--- Admin Users ---")
                try:
                    result = await conn.execute(text("SELECT id, email, role, is_active FROM admin_users"))
                    rows = result.fetchall()
                    if not rows:
                        print("No admin users found.")
                    for r in rows:
                        print(r)
                except Exception as e:
                    print(f"Error querying admin_users: {e}")
            else:
                print("admin_users table not found!")

    except Exception as e:
        print(f"Error: {e}")
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(main())
