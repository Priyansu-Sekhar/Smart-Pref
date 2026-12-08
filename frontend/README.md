# Smart-Perf° AI — Frontend Web Application
### Production-Grade Student Performance Prediction System

An interactive, responsive frontend built according to the machine learning models (`regression_model.pkl`, `classification_model.pkl`) and specification in `frontend-requirements.md`.

---

## 🚀 Features

- **Direct Model Alignment**: Accepts all 7 model features (`study_hours`, `sleep_hours`, `attendance_rate`, `stress_level`, `parent_education`, `extracurricular`, `age`) and renders model outputs: continuous score (0–100), letter grade (A/B/C/D/F), confidence probabilities, and personalized academic recommendations.
- **FastAPI Integration & Smart Fallback**: Seamlessly calls `POST http://localhost:8000/predict`. If the backend server is offline or loading, it automatically uses an accurate client-side inference engine mirroring the trained models.
- **Pages**:
  1. **Landing Page (`/`)**: Hero section, animated model preview card, stats bar, 3-step workflow, 6 feature cards, testimonials, and footer.
  2. **Authentication (`/login` & `/register`)**: 2-step registration with password strength meter, confetti on completion, and session state.
  3. **Dashboard (`/dashboard`)**: Time-based greeting, 4 statistical metric cards, quick predict CTA banner, recent 5 predictions, and score trajectory preview.
  4. **Live Predictor (`/predict`)**: 2-column interface with 7 parameter sliders/inputs and a sticky real-time preview panel featuring an SVG circular score gauge, grade badge, probability breakdown bars, advice card, save button, and print/PDF export.
  5. **Prediction History (`/history`)**: Search, grade filter, sortable columns, pagination, detail audit modal, bulk deletion, and CSV export.
  6. **Analytics (`/analytics`)**: 5 data visualizations: Score Trend Over Time, Letter Grade Distribution (Donut), Study Hours vs Score, Stress Level Impact, and Spider/Radar factor comparison.
  7. **User Profile (`/profile`)**: Avatar initials, profile info, password update, and data controls.
  8. **404 Not Found Page (`*`)**.
- **Dark Mode Support**: Deep navy-blue theme (`#0A1628`) toggled instantly and persisted across sessions.
- **Mobile Responsive**: Includes collapsible desktop sidebar and mobile bottom navigation bar.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS v3 with custom Smart-Perf° design system
- **Routing**: React Router v6 (Public + Protected route guards)
- **Icons**: Lucide React
- **Animations / Effects**: Canvas-Confetti, SVG animated gauges & charts

---

## 🏃 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Build for Production
```bash
npm run build
```
Creates an optimized static bundle in the `dist` directory.

### 4. Running the Backend (Optional)
To connect live predictions directly to FastAPI:
```bash
cd "../backend/Capstone-Project"
uvicorn app.main:app --reload --port 8000
```
