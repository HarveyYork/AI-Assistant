from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import voice, calendar, image, news

print("Starting FastAPI app")

app = FastAPI(title="AI Assistant API", version="1.0.0")

# CORS middleware for mobile app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your mobile app's origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Including routers")
# Include routers
app.include_router(voice.router, prefix="/voice")
print("Voice included")
app.include_router(calendar.router, prefix="/calendar")
print("Calendar included")
app.include_router(image.router, prefix="/image")
print("Image included")
app.include_router(news.router, prefix="/news")
print("News included")

@app.get("/")
async def root():
    return {"message": "AI Assistant API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)