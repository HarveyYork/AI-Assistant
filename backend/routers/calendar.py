from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime, timedelta
from typing import List, Optional

router = APIRouter(tags=["calendar"])

# In-memory event store for prototype
events_db = []

class EventCreate(BaseModel):
    title: str
    description: str
    start_time: datetime
    end_time: datetime

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None

class EventResponse(BaseModel):
    id: int
    title: str
    description: str
    start_time: datetime
    end_time: datetime

class ScheduleRequest(BaseModel):
    request_text: str

def build_event_from_text(text: str):
    title = "Meeting" if "meeting" in text.lower() or "call" in text.lower() else "Task"
    start_time = datetime.now()
    end_time = start_time + timedelta(hours=1)
    return {
        "id": len(events_db) + 1,
        "title": title,
        "description": text.strip(),
        "start_time": start_time,
        "end_time": end_time,
    }

@router.post("/events", response_model=EventResponse)
async def create_event(event: EventCreate):
    """Create a new calendar event"""
    event_data = event.dict()
    event_data["id"] = len(events_db) + 1
    events_db.append(event_data)
    return event_data

@router.get("/events", response_model=List[EventResponse])
async def get_events(skip: int = 0, limit: int = 100):
    """Get all calendar events"""
    sorted_events = sorted(events_db, key=lambda x: x["start_time"])
    return sorted_events[skip:skip+limit]

@router.get("/events/{event_id}", response_model=EventResponse)
async def get_event(event_id: int):
    """Get a specific calendar event"""
    for event in events_db:
        if event["id"] == event_id:
            return event
    raise HTTPException(status_code=404, detail="Event not found")

@router.put("/events/{event_id}", response_model=EventResponse)
async def update_event(event_id: int, event_update: EventUpdate):
    """Update a calendar event"""
    for i, event in enumerate(events_db):
        if event["id"] == event_id:
            update_data = event_update.dict(exclude_unset=True)
            events_db[i].update(update_data)
            return events_db[i]
    raise HTTPException(status_code=404, detail="Event not found")

@router.delete("/events/{event_id}")
async def delete_event(event_id: int):
    """Delete a calendar event"""
    for i, event in enumerate(events_db):
        if event["id"] == event_id:
            deleted = events_db.pop(i)
            return {"message": "Event deleted", "deleted_event": deleted}
    raise HTTPException(status_code=404, detail="Event not found")

@router.post("/schedule", response_model=EventResponse)
async def schedule_event(request: ScheduleRequest):
    """Create a calendar event from natural language request."""
    if not request.request_text.strip():
        raise HTTPException(status_code=400, detail="request_text is required")

    event_data = build_event_from_text(request.request_text)
    events_db.append(event_data)
    return event_data
