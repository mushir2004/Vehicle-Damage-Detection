# 🚗 AI-Powered Vehicle Damage Assessment & Classification

[![Next.js](https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

> A highly scalable, full-stack enterprise application that leverages Deep Learning to instantly localize vehicle damage and logically classify its severity (Minor, Moderate, Severe).

---

## 📸 Application Interface
*(Replace this section with an actual screenshot of your beautiful Next.js UI!)*
<table>
  <tr>
    <td><img src="https://github.com/mushir2004/Car-Damage-App/blob/main/frontend/public/1.png" width="400" alt="UI Screenshot"></td>
    <td><img src="https://github.com/mushir2004/Car-Damage-App/blob/main/frontend/public/3.png" width="400" alt="UI Screenshot"></td>
    <td><img src="https://github.com/mushir2004/Car-Damage-App/blob/main/frontend/public/4.png" width="400" alt="UI Screenshot"></td>
  </tr>
</table>

## 🧠 System Architecture

This application utilizes a decoupled, two-tier architecture. The React frontend interacts with a high-performance Python API that orchestrates a multi-stage AI pipeline.

```mermaid
graph LR
    %% Define Styling
    classDef frontend fill:#3b82f6,stroke:#1d4ed8,stroke-width:2px,color:#fff,rx:10px,ry:10px;
    classDef backend fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff,rx:10px,ry:10px;
    classDef ai fill:#8b5cf6,stroke:#6d28d9,stroke-width:2px,color:#fff,rx:10px,ry:10px;
    classDef user fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#fff,rx:100px,ry:100px;

    %% Nodes
    U((User)):::user

    subgraph Client [Client Tier]
        NextJS["Next.js Frontend<br>(React + Tailwind)"]:::frontend
    end

    subgraph Server [Backend API Tier]
        FastAPI["FastAPI Server<br>(main.py @ /analyze)"]:::backend
        
        subgraph Phase1 [Phase 1: Object Detection]
            YOLO["YOLOv8 Model<br>(best.pt)"]:::ai
        end
        
        subgraph Phase3 [Phase 3: Severity Classification]
            ResNet["PyTorch ResNet18<br>(Feature Extraction)"]:::ai
            Scaler["Standard Scaler<br>(scaler.pkl)"]:::ai
            RF["Random Forest<br>(severity_rf_model.pkl)"]:::ai
        end
    end

    %% Data Flow Connections
    U -- "Uploads Image" --> NextJS
    NextJS -- "POST Multipart/FormData" --> FastAPI
    
    FastAPI -- "Passes Image Array" --> YOLO
    YOLO -- "Returns Detections<br>(Class + Confidence)" --> FastAPI
    
    FastAPI -- "Passes Image Tensor" --> ResNet
    ResNet -- "Returns 512 Deep Features" --> Scaler
    Scaler -- "Normalizes Data" --> RF
    RF -- "Returns Severity<br>(Minor/Moderate/Severe)" --> FastAPI
    
    FastAPI -- "JSON Response<br>{status, severity, detections}" --> NextJS
    NextJS -- "Renders Dynamic Dashboard" --> U
