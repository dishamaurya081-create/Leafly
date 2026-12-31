import json
import os
from pathlib import Path
from io import BytesIO

from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException, Response
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError

from plantnet import identify_plant

load_dotenv()


# Load plant information database
BASE_DIR = Path(__file__).resolve().parent
PLANTS_PATH = BASE_DIR / "plants.json"

with open(PLANTS_PATH, "r", encoding="utf-8") as file:
    PLANTS_DATABASE = json.load(file)


# Create FastAPI application
app = FastAPI(
    title="LEAFLY API",
    description="AI-powered Plant Identification Application",
    version="1.0.0"
)


# CORS Configuration
raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Home Endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to LEAFLY!",
        "status": "Backend is running successfully"
    }


# Health Check Endpoint
@app.get("/health")
def health():
    has_key = bool(os.getenv("PLANTNET_API_KEY"))
    return {"status": "healthy" if has_key else "degraded", "api_key_set": has_key}


@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(status_code=204)


# Upload and Identify Plant
@app.post("/upload")
async def upload_plant_image(file: UploadFile = File(...)):
    allowed_formats = ["JPEG", "PNG", "WEBP"]
    max_size = 10 * 1024 * 1024

    image_data = await file.read()

    # Check empty upload
    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="No image uploaded"
        )

    # Check file size
    if len(image_data) > max_size:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds 10 MB"
        )

    try:
        # Open image
        image = Image.open(BytesIO(image_data))

        # Validate format
        if image.format not in allowed_formats:
            raise HTTPException(
                status_code=400,
                detail="Only JPG, PNG and WEBP images are allowed"
            )

        # Verify image
        image.verify()

        # Reopen image after verification
        image = Image.open(BytesIO(image_data))

        # Get prediction from Pl@ntNet
        prediction = await run_in_threadpool(identify_plant, image)

        # Get predicted plant class
        plant_name = prediction["plant"]

        # Find plant information in JSON database
        plant_info = PLANTS_DATABASE.get(plant_name)

        if plant_info is None:
            raise HTTPException(
                status_code=500,
                detail=f"Plant information not found for {plant_name}"
            )

        # Return complete result
        return {
            "message": "Plant identified successfully!",
            "filename": file.filename,
            "format": image.format,
            "width": image.width,
            "height": image.height,
            "plant": plant_name,
            "confidence": prediction["confidence"],
            "plant_info": plant_info,
            "status": "success"
        }

    except HTTPException:
        raise

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image"
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Plant prediction failed: {str(e)}"
        )