from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
import cv2
import numpy as np
from PIL import Image
import io
import logging
import base64

router = APIRouter(tags=["image"])

class ImageAnalysisResponse(BaseModel):
    category: str
    confidence: float
    description: str
    analysis: str
    text_detected: str = ""

def analyze_image_properties(image_array):
    """Analyze image properties like brightness, contrast, objects"""
    # Convert to grayscale
    if len(image_array.shape) == 3:
        gray = cv2.cvtColor(image_array, cv2.COLOR_BGR2GRAY)
    else:
        gray = image_array
    
    # Calculate brightness
    brightness = np.mean(gray)
    
    # Detect edges to find objects
    edges = cv2.Canny(gray, 50, 150)
    contours, _ = cv2.findContours(edges, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
    
    # Count significant contours
    significant_contours = [c for c in contours if cv2.contourArea(c) > 100]
    
    return {
        'brightness': brightness,
        'edges_detected': len(edges[edges > 0]),
        'objects_detected': len(significant_contours),
    }

def categorize_image(properties):
    """Categorize image based on properties"""
    brightness = properties['brightness']
    edges = properties['edges_detected']
    objects = properties['objects_detected']
    
    if objects > 20:
        return "complex_scene", 0.85
    elif objects > 10:
        return "multiple_objects", 0.80
    elif objects > 3:
        return "objects_detected", 0.75
    elif brightness > 180:
        return "bright_image", 0.70
    elif brightness < 50:
        return "dark_image", 0.70
    elif edges > 5000:
        return "detailed_content", 0.75
    else:
        return "simple_content", 0.65

def extract_text_info(image_array):
    """Detect if image contains text (simple method)"""
    if len(image_array.shape) == 3:
        gray = cv2.cvtColor(image_array, cv2.COLOR_BGR2GRAY)
    else:
        gray = image_array
    
    # Detect text regions using edge detection
    edges = cv2.Canny(gray, 50, 200)
    
    # Detect lines (text usually has horizontal/vertical lines)
    lines = cv2.HoughLinesP(edges, 1, np.pi/180, 50, minLineLength=20, maxLineGap=10)
    
    if lines is not None and len(lines) > 10:
        return "Yes, text detected in image"
    else:
        return "No text detected"

@router.post("/analyze", response_model=ImageAnalysisResponse)
async def analyze_image(file: UploadFile = File(...)):
    """
    Analyze uploaded image and provide insights like Google Lens
    - Detects objects/complexity
    - Analyzes brightness and composition
    - Detects if text is present
    """
    try:
        # Read image file
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))

        # Convert to OpenCV format
        opencv_image = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
        height, width = opencv_image.shape[:2]

        # Analyze image properties
        properties = analyze_image_properties(opencv_image)
        category, confidence = categorize_image(properties)
        
        # Detect text
        text_info = extract_text_info(opencv_image)
        
        # Create description
        brightness_level = "bright" if properties['brightness'] > 150 else "dark" if properties['brightness'] < 100 else "normal"
        object_desc = f"Contains approximately {properties['objects_detected']} objects or regions"
        
        if properties['objects_detected'] > 20:
            complexity = "Complex scene with multiple elements"
        elif properties['objects_detected'] > 5:
            complexity = "Moderately complex with several objects"
        else:
            complexity = "Simple scene"
        
        description = f"{object_desc}. {complexity}. Image has {brightness_level} lighting."
        
        # Create analysis text
        analysis_text = (
            f"Image Analysis:\n"
            f"- Category: {category.replace('_', ' ').title()}\n"
            f"- Dimensions: {width}x{height} pixels\n"
            f"- Brightness Level: {brightness_level.title()} ({properties['brightness']:.0f})\n"
            f"- Detected Objects/Regions: {properties['objects_detected']}\n"
            f"- Text Presence: {text_info}\n"
            f"- Overall Composition: {complexity}"
        )
        
        return ImageAnalysisResponse(
            category=category.replace('_', ' ').title(),
            confidence=float(confidence),
            description=description,
            analysis=analysis_text,
            text_detected=text_info,
        )

    except Exception as e:
        logging.error(f"Error analyzing image: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to analyze image: {str(e)}")

@router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    """
    Upload and store image for processing
    """
    try:
        contents = await file.read()
        # In production, save to disk or cloud storage
        # For now, just return success
        return {"filename": file.filename, "size": len(contents), "status": "uploaded"}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to upload image")
