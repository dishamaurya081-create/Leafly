import json
from pathlib import Path

import numpy as np
import tensorflow as tf
from PIL import Image, ImageOps


# Paths to the trained model and class names
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "LEAFLY_Plant_Model.keras"
CLASSES_PATH = BASE_DIR / "models" / "LEAFLY_classes.json"

CLASS_NAMES = []
model = None
MODEL_LOAD_ERROR = None

try:
    if not CLASSES_PATH.exists():
        raise FileNotFoundError(f"Class file not found: {CLASSES_PATH}")
    with open(CLASSES_PATH, "r", encoding="utf-8") as file:
        CLASS_NAMES = json.load(file)

    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")
    model = tf.keras.models.load_model(MODEL_PATH)

    print("LEAFLY model loaded successfully!")
    print("Number of classes:", len(CLASS_NAMES))
except Exception as exc:
    MODEL_LOAD_ERROR = str(exc)
    print(f"WARNING: Failed to load LEAFLY model: {MODEL_LOAD_ERROR}")


def is_model_loaded() -> bool:
    return model is not None and len(CLASS_NAMES) > 0


def predict_plant(image: Image.Image):
    if not is_model_loaded():
        raise RuntimeError(MODEL_LOAD_ERROR or "ML model is not loaded")

    # Respect EXIF orientation from phone/camera photos before converting
    image = ImageOps.exif_transpose(image)

    # Convert image to RGB
    image = image.convert("RGB")

    # Resize to model input dimensions (bilinear matches Keras default)
    image = image.resize((224, 224), Image.Resampling.BILINEAR)

    # Convert image to NumPy array in [0, 255] range.
    # LEAFLY_Plant_Model.keras already includes MobileNetV2 rescaling
    # (TrueDivide 127.5 -> Subtract 1.0), so calling preprocess_input here
    # would double-preprocess the image and collapse all inputs.
    image_array = np.array(image, dtype=np.float32)

    # Add batch dimension
    image_array = np.expand_dims(image_array, axis=0)

    # Make prediction
    predictions = model.predict(image_array, verbose=0)

    # Get predicted class
    predicted_index = int(np.argmax(predictions[0]))
    confidence = float(predictions[0][predicted_index])

    return {
        "plant": CLASS_NAMES[predicted_index],
        "confidence": round(confidence * 100, 2)
    }
