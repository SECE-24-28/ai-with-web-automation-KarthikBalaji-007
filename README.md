# 🌿 LeafLens AI — Leaf Disease Detection

An AI-powered web application that detects plant leaf diseases from images using a **VGG19-based deep learning model** trained on the PlantVillage dataset.

## 🔬 Model Details

| Property | Value |
|---|---|
| Architecture | VGG19 (Transfer Learning) |
| Input Size | 256 × 256 pixels |
| Output Classes | 38 (diseases + healthy) |
| Supported Plants | 14 species |
| Dataset | PlantVillage |

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + Vite |
| **Styling** | Vanilla CSS (Neo-Brutalist Design) |
| **Backend** | FastAPI (Python) |
| **ML Framework** | TensorFlow / Keras |
| **Image Processing** | Pillow, NumPy |

## 🚀 Running the App Locally

### Prerequisites
- Python 3.10 with Anaconda (`deep_learning_env`)
- Node.js 18+

### 1. Start the Backend
```bash
conda activate deep_learning_env
cd backend
uvicorn main:app --reload --port 8000
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## 📁 Project Structure

```
Leaf Disease Detection/
├── backend/
│   └── main.py          # FastAPI server with /predict endpoint
├── frontend/
│   ├── src/
│   │   ├── App.jsx      # Main React component
│   │   └── index.css    # Neo-Brutalist design system
│   ├── index.html
│   └── package.json
├── inspect_model.py     # Utility script to inspect model layers
└── README.md
```

> **Note:** The `Models/` folder (containing `best_model.h5`) is excluded from this repository due to file size. Place the model file at `Models/best_model.h5` before running the backend.

## 🌱 Supported Plant Species

Apple, Blueberry, Cherry, Corn, Grape, Orange, Peach, Pepper, Potato, Raspberry, Soybean, Squash, Strawberry, Tomato
