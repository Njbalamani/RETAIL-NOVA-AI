# Installation

## Prerequisites
- Java 21 (JAVA_HOME set)
- Maven 3.9+
- Node.js 18+ and npm
- Python 3.11+

## 1) Backend
```bash
cd Retail-Nova-AI/backend
mvn clean package
mvn spring-boot:run -Dspring-boot.run.profiles=local
```
Backend default: `http://localhost:8080` (local profile uses H2).

## 2) AI Service
```bash
cd Retail-Nova-AI/ai-service
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

## 3) Frontend
```bash
cd Retail-Nova-AI/frontend
npm install
npm run dev
```
Frontend default: `http://localhost:5173`.

## Environment
Copy `.env.example` to `.env` as needed. Do not commit secrets.
