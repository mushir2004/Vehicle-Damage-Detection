from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pickle
from ultralytics import YOLO
from PIL import Image
import io
import torch
import torchvision.transforms as transforms
import torchvision.models as models
import numpy as np

app = FastAPI()

# Allow Next.js to talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("🚀 Loading AI Models into Memory...")

# 1. Load YOLOv8 for Damage Detection (Paths are relative to the backend folder)
yolo_model = YOLO("models/best.pt")

# 2. Load Phase 3 Models (Random Forest & Scaler)
with open("models/severity_rf_model.pkl", "rb") as f:
    rf_model = pickle.load(f)

with open("models/scaler.pkl", "rb") as f:
    scaler = pickle.load(f)

# 3. Setup ResNet18 Feature Extractor (The Missing Piece!)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
resnet = models.resnet18(weights=models.ResNet18_Weights.IMAGENET1K_V1)
# Strip the final classification layer to just get the features
resnet = torch.nn.Sequential(*(list(resnet.children())[:-1])).to(device).eval()

# How the image needs to be formatted for ResNet
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

@app.post("/analyze")
async def analyze_image(file: UploadFile = File(...)):
    try:
        # Read the uploaded image
        image_bytes = await file.read()
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        
        # --- PHASE 1: YOLO Detection ---
        yolo_results = yolo_model(img)[0]
        detections = []
        for box in yolo_results.boxes:
            cls_id = int(box.cls[0])
            cls_name = yolo_model.names[cls_id]
            conf = float(box.conf[0])
            detections.append({
                "type": cls_name, 
                "confidence": round(conf * 100, 2)
            })
        
        # --- PHASE 3: Severity Classification ---
        # 1. Format image for ResNet and extract deep features
        img_t = transform(img).unsqueeze(0).to(device)
        with torch.no_grad():
            features = resnet(img_t).squeeze().cpu().numpy()
        
        # 2. Scale the features exactly how we did in Colab
        features_scaled = scaler.transform([features])
        
        # 3. Ask Random Forest for the final verdict
        severity_pred = rf_model.predict(features_scaled)[0]
        
        # Map the numeric prediction back to text (0=Minor, 1=Moderate, 2=Severe)
        severity_map = {0: "Minor", 1: "Moderate", 2: "Severe"}
        final_severity = severity_map.get(int(severity_pred), "Unknown")
        
        # --- FINAL JSON RESPONSE ---
        return {
            "status": "success",
            "severity": final_severity,
            "detections": detections
        }
        
    except Exception as e:
        print(f"Error processing image: {e}")
        return {"status": "error", "message": str(e)}