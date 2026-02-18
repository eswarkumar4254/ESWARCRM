import asyncio
from sqlalchemy import text
from app.database import engine

async def main():
    try:
        async with engine.connect() as conn:
            result = await conn.execute(text("SELECT email FROM master_users"))
            rows = result.fetchall()
            print("Master Emails:", [r[0] for r in rows])
    except Exception as e:
        print(f"Error: {e}")
    finally:
        await engine.dispose()

if __name__ == "__main__":
    import sys
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(main())
