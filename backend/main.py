from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os

app = FastAPI(title="LeafLens AI - Plant Disease Detection API")

# Allow requests from the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the model globally when the server starts
MODEL_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "Models", "best_model.h5"))
try:
    model = tf.keras.models.load_model(MODEL_PATH)
    print(f"Model loaded successfully from {MODEL_PATH}")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

# Standard 38 classes for PlantVillage dataset
CLASS_NAMES = [
    'Apple___Apple_scab', 'Apple___Black_rot', 'Apple___Cedar_apple_rust', 'Apple___healthy',
    'Blueberry___healthy', 'Cherry_(including_sour)___Powdery_mildew', 'Cherry_(including_sour)___healthy',
    'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot', 'Corn_(maize)___Common_rust_',
    'Corn_(maize)___Northern_Leaf_Blight', 'Corn_(maize)___healthy', 'Grape___Black_rot',
    'Grape___Esca_(Black_Measles)', 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)', 'Grape___healthy',
    'Orange___Haunglongbing_(Citrus_greening)', 'Peach___Bacterial_spot', 'Peach___healthy',
    'Pepper,_bell___Bacterial_spot', 'Pepper,_bell___healthy', 'Potato___Early_blight',
    'Potato___Late_blight', 'Potato___healthy', 'Raspberry___healthy', 'Soybean___healthy',
    'Squash___Powdery_mildew', 'Strawberry___Leaf_scorch', 'Strawberry___healthy',
    'Tomato___Bacterial_spot', 'Tomato___Early_blight', 'Tomato___Late_blight', 'Tomato___Leaf_Mold',
    'Tomato___Septoria_leaf_spot', 'Tomato___Spider_mites Two-spotted_spider_mite',
    'Tomato___Target_Spot', 'Tomato___Tomato_Yellow_Leaf_Curl_Virus', 'Tomato___Tomato_mosaic_virus',
    'Tomato___healthy'
]

def prepare_image(image_bytes):
    """Preprocesses the image to match the model's expected input shape (256, 256, 3)."""
    img = Image.open(io.BytesIO(image_bytes))
    img = img.convert('RGB')
    img = img.resize((256, 256))
    img_array = np.array(img, dtype=np.float32)
    img_array = np.expand_dims(img_array, axis=0)
    return img_array

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if model is None:
        raise HTTPException(status_code=500, detail="Model could not be loaded on the server.")

    # Validate it's an image using content_type (more reliable than filename)
    allowed_types = ("image/png", "image/jpeg", "image/jpg", "image/webp")
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: '{file.content_type}'. Please upload a PNG, JPG, or WEBP image."
        )

    try:
        image_bytes = await file.read()
        processed_image = prepare_image(image_bytes)
        predictions = model.predict(processed_image)

        predicted_class_idx = int(np.argmax(predictions[0]))
        confidence_float = float(np.max(predictions[0]))

        raw_name = CLASS_NAMES[predicted_class_idx]
        # Format: "Apple - Apple scab"
        formatted_name = raw_name.replace("___", " - ").replace("_", " ").strip()

        is_healthy = "healthy" in raw_name.lower()

        return {
            "prediction": formatted_name,
            "confidence": round(confidence_float * 100, 2),  # plain float e.g. 94.57
            "is_healthy": is_healthy,
            "raw_class": raw_name,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

@app.get("/")
def read_root():
    return {"message": "LeafLens AI API is running. POST an image to /predict."}

@app.get("/classes")
def get_classes():
    return {"total_classes": len(CLASS_NAMES), "classes": CLASS_NAMES}
