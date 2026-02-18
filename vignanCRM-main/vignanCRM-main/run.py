"""Run uvicorn with port from API_PORT env (for dev launcher auto port assignment)."""
import os
import uvicorn

if __name__ == "__main__":
    port = int(os.environ.get("API_PORT", "8000"))
    uvicorn.run(
        "app.main:app",
        host=os.environ.get("API_HOST", "0.0.0.0"),
        port=port,
        reload=True,
    )
