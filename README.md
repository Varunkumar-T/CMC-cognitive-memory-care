# CMC — Cognitive Memory Care Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-cognitive--memory--care.netlify.app-00C7B7?logo=netlify&logoColor=white)](https://cognitive-memory-care.netlify.app/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-purple.svg?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> 🚀 **Live Demo:** [https://cognitive-memory-care.netlify.app](https://cognitive-memory-care.netlify.app/)
>
> **"Train Your Memory. Track Your Progress. Protect What Matters."**
> 
> An interconnected, offline-first assistive telehealth and remote patient monitoring (RPM) platform supporting elderly individuals living with cognitive decline or dementia, their family caregivers, and attending clinicians.

---

## 💡 Origin & Problem Statement

CMC was originally engineered in response to **Smart India Hackathon (SIH26003)**:
> *"AI-Based Cognitive Gaming and Memory Assistance Platform for Elderly Dementia Patients in the North Eastern Region (NER)."*

Designed specifically for low-resource and regional healthcare contexts:
* **Multilingual support:** English, Assamese (অসমীয়া), Bengali (বাংলা), Hindi (हिन्दी), and Tamil (தமிழ்).
* **Zero Hardware Barrier:** Operates with physical BLE fitness smartbands **or** smartphone accelerometers as a zero-cost hardware fallback.
* **100% Offline-First:** Zero mandatory cloud dependencies—all state, routines, and games function without internet connectivity.

---

## 🏛️ 3-Portal Interconnected Architecture

CMC organizes care into three dedicated interfaces connected through a real-time reactive data layer:

```
                                  ┌──────────────────────────────┐
                                  │   ACCESS & AUTH GATEWAY (/)  │
                                  │   (1-Click Reviewer Portals) │
                                  └──────────────┬───────────────┘
                                                 │
                   ┌─────────────────────────────┼─────────────────────────────┐
                   ▼                             ▼                             ▼
       🟢 PATIENT PORTAL              🟡 CAREGIVER PORTAL           🔵 HOSPITAL PORTAL
    ─────────────────────────     ─────────────────────────     ─────────────────────────
    • Daily Routine & Meds        • Caregiver Monitoring Hub    • Multi-Patient Directory
    • 4 Cognitive Brain Games     • Wearable & Motion Sensors   • Longitudinal Telemetry
    • One-Touch SOS Button        • Routine & Med Scheduler     • 1-Click PDF Report Gen
    • Voice Check-In Overlay      • Emergency Contacts & VQ     • Prescribed Care Plans
    • High-Contrast Settings      • Pacing & Safety Thresholds  • Physician Sign-off
```

---

## 🚀 Key Features by Portal

### 🟢 1. Patient Portal (Accessible & Calming)
* **Distraction-Free Dashboard:** Large touch targets, time-of-day greeting, and positive streak badges.
* **Medication & Routine Checklist:** Scheduled daily activities with dedicated medication pill indicators and a one-tap green **"Mark Taken"** button.
* **🆘 One-Touch Emergency SOS Button:** A prominent, reassuring help button that immediately dials the primary caregiver (`tel:`) and triggers an emergency alert on caregiver and hospital screens.
* **4 Cognitive Care Games:**
  1. *Memory Garden (Memory Match):* Nature/cultural symbol matching.
  2. *Sequence Memory:* Large-tile Simon-style sequence memorization.
  3. *Pattern Recognition:* Odd-one-out shape and color challenge.
  4. *Word Recall:* Timed study phase with distractor word filtering.
* **Personalized Verification Modal:** Pops up during inactivity to prompt the patient with familiar memory questions via speech synthesis and optional voice recognition.

### 🟡 2. Caregiver Portal (Monitoring & Safety Management)
* **Live Mission Control Hub:** Real-time patient safety status, GPS coordinates, and direct emergency call buttons.
* **Dual-Sensor Telemetry:**
  * *Option A: Real Web Bluetooth (BLE):* Pairs directly with standard GATT Heart Rate (`0x180D`) and Battery (`0x180F`) devices.
  * *Option B: Phone Motion Accelerometer (`DeviceMotionEvent`):* Free, zero-hardware movement detection using the phone's internal sensors.
  * *Option C: Interactive Demo Simulator:* 2-minute workflow simulator for testing inactivity escalation and sirens.
* **Routine & Medication Scheduler:** Full CRUD management of daily activities, medication dosages, and reminder times.
* **Memory Question Bank:** Curate personalized security questions with an *"Auto-Suggest from Profile"* helper.

### 🔵 3. Hospital / Clinical Management Portal (Doctor & RPM)
* **Multi-Patient Clinic Registry:** Filterable directory of all registered patients showing safety status badges, alert flags, and cognitive trajectories.
* **Clinical Patient Deep-Dive:** 30-day cognitive performance graphs, medication adherence percentages, and historical incident logs.
* **📄 One-Click Clinical PDF Report Generator:** Compiles a formatted, printable assessment report ready for the physician's clipboard or patient physical file.

---

## 🔊 Emergency Audio & Safety Alarm System

* **Web Audio Synthesis:** Generates a loud, piercing dual-frequency siren (alternating between 880Hz and 1760Hz) directly from the device's speakers without external MP3 files.
* **Autoplay Compliance:** Pre-warms the `AudioContext` on user interaction to ensure emergency alarms are never blocked silently by browser policies.
* **Haptic Vibration:** Triggers device vibration patterns on mobile phones during critical alerts.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | React 18.3, TypeScript 5.5, Vite 5.4 |
| **Styling & UI** | Tailwind CSS 3.4, Lucide Icons |
| **Data Visualization** | Recharts (Responsive Line & Area Charts) |
| **Browser Hardware APIs** | Web Audio API, Web Speech API, Web Bluetooth, Geolocation API, DeviceMotionEvent |
| **Persistence** | LocalStorage Abstraction Facade (Swap-ready for IndexedDB/Cloud Sync) |
| **PWA** | Progressive Web App Manifest & Service Worker (Installable on iOS & Android) |

---

## 💻 Installation & Local Development

### 1. Clone the repository
```bash
git clone https://github.com/your-username/cmc-cognitive-memory-care.git
cd cmc-cognitive-memory-care
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run development server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for production
```bash
npm run build
```
Creates an optimized, production-ready bundle in `dist/` with **0 TypeScript errors**.

---

## 🌐 Deploy to Vercel (1-Click & Free)

1. Push your code to your GitHub account:
   ```bash
   git add .
   git commit -m "feat: complete 3-portal CMC healthcare architecture"
   git push origin main
   ```
2. Go to [vercel.com](https://vercel.com) and log in with GitHub.
3. Click **"Add New Project"** $\rightarrow$ select your `cmc-cognitive-memory-care` repository.
4. Keep the default settings (Framework: Vite) and click **"Deploy"**.
5. In under 60 seconds, you will have a live public URL (e.g., `https://cmc-care.vercel.app`) to add to your resume and GitHub header!

---

## 📝 Resume & Interview Talking Points

* **System Architecture:** *"Engineered an offline-first assistive healthcare platform featuring Role-Based Access Control (RBAC) across Patient, Caregiver, and Clinical Doctor portals."*
* **Hardware & Sensor Integration:** *"Built a hardware abstraction layer supporting Web Bluetooth Low Energy (BLE) GATT services alongside smartphone accelerometer motion telemetry (`DeviceMotionEvent`)."*
* **Medical Domain Ethics:** *"Designed transparent rule-based cognitive analytics avoiding pseudo-clinical AI diagnoses, ensuring clear boundaries for medical safety."*
* **State Synchronization:** *"Implemented client-side reactive state synchronization where patient cognitive game sessions immediately update caregiver telemetry and doctor clinical PDF reports."*

---

## ⚠️ Medical Boundary Disclaimer

**CMC is a cognitive assistance, safety monitoring, and caregiver-support platform. CMC is not a medical diagnostic or treatment system, and its cognitive analytics are not clinically validated.** CMC does not diagnose dementia or Alzheimer's disease, replace physicians, or infer clinical conclusions from missed check-ins.
