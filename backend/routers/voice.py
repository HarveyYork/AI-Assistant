from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import logging
import random

router = APIRouter(tags=["voice"])

class VoiceRequest(BaseModel):
    message: str
    context: str = "general"

class VoiceResponse(BaseModel):
    response: str
    confidence: float

# Simple intelligent response generator without heavy models
def generate_smart_response(message: str) -> tuple[str, float]:
    """Generate an intelligent response without loading heavy models"""
    message_lower = message.lower().strip()
    
    # Extract intent and respond accordingly
    responses = {
        # Greeting responses
        r"hello|hi|hey|greet": [
            "Hello! How can I assist you today?",
            "Hi there! What can I help you with?",
            "Hey! What's on your mind?",
        ],
        
        # Question responses
        r"how are you|how's it going": [
            "I'm doing great! Ready to help. What do you need?",
            "I'm functioning perfectly. How can I assist?",
            "All systems operational! What can I do for you?",
        ],
        
        # Time/Date questions
        r"what time|what date|tell me the time": [
            f"It's currently {__import__('datetime').datetime.now().strftime('%H:%M:%S')}",
            f"The current time is {__import__('datetime').datetime.now().strftime('%Y-%m-%d %H:%M')}",
        ],
        
        # Help requests
        r"help|assist|support": [
            "I can help with chat, calendar scheduling, image analysis, and news. What do you need?",
            "I'm here to assist! You can use me for chat, calendar, image analysis, or news. Which would you like?",
        ],
        
        # General questions
        r"what|who|when|where|why": [
            "That's a great question! Can you be more specific?",
            "Interesting query! Tell me more details and I'll help.",
            "I'd love to help! Could you provide more context?",
        ],
        
        # Thanks
        r"thank|thanks|thx": [
            "You're welcome! Is there anything else I can help with?",
            "Happy to help! Need anything else?",
            "My pleasure! Anything else?",
        ],
        
        # Default responses for everything else
    }
    
    import re
    for pattern, response_list in responses.items():
        if re.search(pattern, message_lower):
            return random.choice(response_list), 0.85
    
    # Fallback: Echo back and ask for clarity
    if len(message) < 5:
        return "I didn't quite catch that. Could you please rephrase?", 0.7
    else:
        return f"Interesting! You mentioned something about '{message[:30]}...'. Tell me more and I'll help!", 0.75

@router.post("/respond", response_model=VoiceResponse)
async def generate_response(request: VoiceRequest):
    """
    Generate an intelligent response to a chat/voice message
    """
    try:
        if not request.message or not request.message.strip():
            raise HTTPException(status_code=400, detail="Message cannot be empty")
        
        response, confidence = generate_smart_response(request.message)
        
        return VoiceResponse(response=response, confidence=min(1.0, confidence))

    except Exception as e:
        logging.error(f"Error generating response: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate response")