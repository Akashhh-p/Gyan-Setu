# Gyan Setu AI System

A comprehensive AI-powered solution for educational institutions combining Natural Language Processing (NLP) and multimodal AI technologies.

## 🎯 Overview

Gyan Setu is an advanced AI system designed to assist students through two integrated modules:

1. **AI Chatbot Assistance System** - Answers queries about admissions, colleges, scholarships, hostels, and placements
2. **File Information Extractor** - Extracts information, summaries, and descriptions from uploaded images and documents

## 🧠 Core Functionalities

### 1. Chatbot Module (NLP)

- Interactive chatbot interface for students, parents, and staff
- Handles queries related to:
  - Admissions & eligibility criteria
  - Fee structure
  - College & course details
  - Scholarship information
  - Hostel & placement info
- Uses Google Gemini API for understanding and generating responses
- Supports text-based interaction

### 2. File Information Extractor

- Upload images, PDFs, and text files for AI analysis
- Extract detailed information, summaries, and descriptions
- Supports common educational document formats
- Provides structured output with key points and insights
- Voice-to-text conversion directly in the browser
- Camera capture for instant image analysis

## 🏗️ Architecture

```
Frontend (React + TypeScript + Vite)
│
├── Chat Interface
└── File Upload Module
│
Backend (Node.js + Express)
│
├── Chat API (Google Gemini Integration)
└── File Processing API (Multimodal AI)
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Google API Key for Gemini

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd gyan-setu
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

4. **Configure environment variables:**
   Create a `.env` file in the backend directory:
   ```env
   GOOGLE_API_KEY=your_google_api_key_here
   PORT=3002
   ```

### Running the Application

1. **Start the backend server:**
   ```bash
   cd backend
   node server.js
   ```

2. **Start the frontend development server:**
   ```bash
   npm run dev
   ```

3. **Access the application:**
   Open your browser and navigate to `http://localhost:3001`

## 🛠️ Technologies Used

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **AI/ML:** Google Gemini API (multimodal capabilities)
- **File Processing:** Multer, Base64 encoding
- **Image Processing:** HTML5 Canvas, File API
- **Voice Input:** Web Speech API (browser-based)

## 📊 Features

### Chatbot Capabilities
- Real-time conversational AI
- Context-aware responses
- Technical subject expertise
- Personalized academic assistance

### File Information Extractor
- Image analysis and description
- Document summarization (PDF, TXT, DOC, XLS, PPT)
- Key information extraction
- Voice-to-text conversion (browser-based)
- Camera capture for instant analysis
- Structured output formatting

## 🔧 Development

### Project Structure
```
gyan-setu/
├── components/          # React components
│   ├── ChatWindow.tsx   # Chat display component
│   └── ChatInput.tsx    # Message input component
├── services/            # Business logic and API services
├── backend/             # Backend server
│   ├── server.js        # Main server file
│   └── ...              # API routes and utilities
├── docs/                # Documentation
└── ...                  # Configuration files
```

### Available Scripts

- `npm run dev` - Start frontend development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `node server.js` (in backend) - Start backend server

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Google Gemini API for powering the AI capabilities
- All contributors to this project