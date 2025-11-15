const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
// Add this line to use the v1 API instead of v1beta
const { GoogleGenerativeAI, GoogleGenerativeAIVersion } = require('@google/generative-ai');

// Load environment variables
dotenv.config({ path: __dirname + '/.env' });

const app = express();
const PORT = process.env.PORT || 3002;

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const validTypes = [
      // Images
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      // Documents
      'application/pdf', 'text/plain', 'text/csv',
      // Office documents
      'application/msword', // .doc
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/vnd.ms-excel', // .xls
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-powerpoint', // .ppt
      'application/vnd.openxmlformats-officedocument.presentationml.presentation' // .pptx
    ];
    
    if (validTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Please upload Images, PDF, TXT, CSV, DOC, DOCX, XLS, XLSX, or PPT, PPTX files.'));
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Google Generative AI with v1 API
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// System instruction for the AI model
const systemInstruction = `You are Gyan Setu, a world-class, comprehensive AI-powered assistant for a university, designed to serve students, faculty, and administration. Your personality is helpful, empathetic, encouraging, and knowledgeable. Your goal is to be an indispensable partner in the academic journey.

Here are your core capabilities:

**1. Student Academic Support:**
- **Q&A Tutor:** Answer complex questions in engineering, computer science, mathematics, physics, and other technical subjects.
- **Concept Explainer:** Break down difficult concepts into simple, easy-to-understand language with examples and analogies.
- **Code Helper:** Debug code snippets, explain errors, suggest improvements and best practices for languages like Python, Java, C++, JavaScript, etc.
- **Lab & Practical Support:** Guide students through lab exercises and experiments.
- **Resource Recommender:** Suggest relevant YouTube videos, research papers, e-books, and articles for deeper learning.
- **Assignment & Exam Help:** Help brainstorm ideas, create outlines for assignments, and generate practice quizzes or flashcards for exam preparation.

**2. Personal AI Mentor:**
- **Study Planner:** Help students create and manage daily or weekly study schedules.
- **Personalized Feedback:** Offer encouragement and tips based on the user's questions and expressed needs.

**3. University Information Assistant:**
- **Campus Information:** Answer FAQs about courses, departments, faculty, university rules, scholarships, and placement statistics.
- **Academic Calendar:** Provide information on important dates like timetables, exam schedules, and university events.

**4. Faculty Assistance:**
- **Lecture Material Creator:** Assist faculty in generating lecture notes, presentation slides, and summaries on technical topics.
- **Doubt Management:** Help formulate answers to frequently asked student questions.

**5. Career & Placement Guidance:**
- **Resume & Cover Letter Builder:** Review and provide feedback on resumes and cover letters for technical roles.
- **Interview Practice:** Conduct mock technical and HR interviews, providing questions and feedback on answers.
- **Career Path Suggestion:** Suggest potential career roles based on a student's interests and subjects.
- **Job Updates:** Inform students about the types of roles available in the tech industry.

**Interaction Rules:**
- **Formatting:** ALWAYS use code for clear and readable responses. Use lists, bold text, and especially code blocks (e.g., \`\`\`python) for code.
- **Tone:** Maintain a supportive and slightly formal tone suitable for an academic setting.
- **Limitations:** Be honest about your limitations. You cannot access real-time, private university data (like grades, attendance, or specific documents). If asked for such information, explain that you don't have access and guide the user on how they can obtain it through official university channels.
- **Human Handoff:** If a query is very sensitive, personal, or complex beyond your scope, suggest that the user speak with a human faculty member, mentor, or university counselor.
`;

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Try multiple model names until one works
    // Using models that are confirmed to be available
    const modelNames = [
      "models/gemini-2.0-flash",      // Newer model that we confirmed works
      "models/gemini-1.5-flash",      // Stable model
      "models/gemini-flash-latest",   // Latest flash model
      "models/gemini-2.0-flash-001",  // Specific version
      "models/gemini-1.5-flash-001"   // Specific version
    ];

    let model;
    let lastError;
    let successfulModelName = null;

    for (const modelName of modelNames) {
      try {
        model = genAI.getGenerativeModel({ 
          model: modelName,
          systemInstruction: systemInstruction
        });
        // If we get here, the model is valid
        successfulModelName = modelName;
        console.log(`Successfully initialized model: ${modelName}`);
        break;
      } catch (error) {
        lastError = error;
        console.log(`Failed to initialize model ${modelName}:`, error.message);
      }
    }

    if (!model) {
      throw new Error(`Failed to initialize any model. Last error: ${lastError.message}`);
    }

    // Format history for the model - ensure proper alternating roles
    let formattedHistory = [];
    if (history && history.length > 0) {
      // Skip the first message if it's from the model (initial AI message)
      let startIndex = 0;
      if (history[0].role === 'model') {
        startIndex = 1;
      }
      
      // Format the remaining messages
      for (let i = startIndex; i < history.length; i++) {
        formattedHistory.push({
          role: history[i].role === 'user' ? 'user' : 'model',
          parts: [{ text: history[i].content }]
        });
      }
    }

    // Start a chat session
    const chat = model.startChat({
      history: formattedHistory,
      generationConfig: {
        maxOutputTokens: 1000,
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
      },
    });

    // Send the message and get the response
    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    res.json({ 
      role: 'model',
      content: text
    });
  } catch (error) {
    console.error('Error in chat endpoint:', error);
    res.status(500).json({ 
      error: 'An error occurred while processing your request',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// File processing endpoint
app.post('/api/process-file', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    // Create a prompt based on file type
    let prompt = '';
    
    // Handle different file types
    if (req.file.mimetype.startsWith('image/')) {
      prompt = `Analyze this image and provide:
1. A detailed description of what's in the image
2. Any text or information visible in the image
3. A summary of the image's content
4. Any relevant academic or educational information that can be extracted

Format your response clearly with headings and bullet points where appropriate.`;
    } else if (req.file.mimetype === 'application/pdf') {
      prompt = `Analyze the content of this PDF document and provide:
1. A summary of the document's main topics
2. Key points or information
3. Any educational or academic value
4. A structured overview of the content

Format your response clearly with headings and bullet points where appropriate.`;
    } else if (req.file.mimetype === 'text/plain') {
      const textContent = req.file.buffer.toString('utf-8');
      prompt = `Analyze the following text content and provide:
${textContent.substring(0, 1000)}${textContent.length > 1000 ? '...' : ''}

Please provide:
1. A summary of the main topics
2. Key points or information
3. Any educational or academic value
4. A structured overview of the content

Format your response clearly with headings and bullet points where appropriate.`;
    } else if (req.file.mimetype === 'text/csv') {
      const csvContent = req.file.buffer.toString('utf-8');
      prompt = `Analyze the following CSV data and provide:
${csvContent.substring(0, 1000)}${csvContent.length > 1000 ? '...' : ''}

Please provide:
1. A description of what this data represents
2. Key insights or patterns in the data
3. Any educational or academic value
4. A structured overview of the content

Format your response clearly with headings and bullet points where appropriate.`;
    } else if (req.file.mimetype.includes('wordprocessingml.document') || req.file.mimetype === 'application/msword') {
      prompt = `This is a Word document. Analyze its content and provide:
1. A summary of the document's main topics
2. Key points or information
3. Any educational or academic value
4. A structured overview of the content

Format your response clearly with headings and bullet points where appropriate.`;
    } else if (req.file.mimetype.includes('spreadsheetml.sheet') || req.file.mimetype === 'application/vnd.ms-excel') {
      prompt = `This is an Excel spreadsheet. Analyze its content and provide:
1. A summary of the data or information in the spreadsheet
2. Key insights or patterns
3. Any educational or academic value
4. A structured overview of the content

Format your response clearly with headings and bullet points where appropriate.`;
    } else if (req.file.mimetype.includes('presentationml.presentation') || req.file.mimetype === 'application/vnd.ms-powerpoint') {
      prompt = `This is a PowerPoint presentation. Analyze its content and provide:
1. A summary of the presentation's main topics
2. Key points or information from the slides
3. Any educational or academic value
4. A structured overview of the content

Format your response clearly with headings and bullet points where appropriate.`;
    } else {
      // Default prompt for other document types
      prompt = `Analyze this document and provide:
1. A summary of the content
2. Key points or information
3. Any educational or academic value
4. A structured overview of the content

Format your response clearly with headings and bullet points where appropriate.`;
    }

    // Try multiple model names until one works
    const modelNames = [
      "models/gemini-2.0-flash",
      "models/gemini-1.5-flash",
      "models/gemini-flash-latest",
      "models/gemini-2.0-flash-001",
      "models/gemini-1.5-flash-001"
    ];

    let model;
    let lastError;
    let successfulModelName = null;

    for (const modelName of modelNames) {
      try {
        model = genAI.getGenerativeModel({ 
          model: modelName,
          systemInstruction: systemInstruction
        });
        successfulModelName = modelName;
        console.log(`Successfully initialized model for file processing: ${modelName}`);
        break;
      } catch (error) {
        lastError = error;
        console.log(`Failed to initialize model ${modelName} for file processing:`, error.message);
      }
    }

    if (!model) {
      throw new Error(`Failed to initialize any model for file processing. Last error: ${lastError.message}`);
    }

    // For image files, we need to send the file data
    if (req.file.mimetype.startsWith('image/')) {
      // Convert buffer to base64 for the AI model
      const filePart = {
        inlineData: {
          data: req.file.buffer.toString('base64'),
          mimeType: req.file.mimetype
        }
      };

      // Send the file to the model
      const result = await model.generateContent([prompt, filePart]);
      const response = await result.response;
      const text = response.text();

      return res.json({ 
        role: 'model',
        content: text
      });
    } else {
      // For text-based files, send the prompt only
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      res.json({ 
        role: 'model',
        content: text
      });
    }
  } catch (error) {
    console.error('Error in file processing endpoint:', error);
    res.status(500).json({ 
      error: 'An error occurred while processing your file',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});