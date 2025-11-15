const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
dotenv.config();

async function testApiKey() {
  try {
    console.log('Testing API key:', process.env.GOOGLE_API_KEY);
    
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    
    // Try to initialize a model
    const model = genAI.getGenerativeModel({ model: "models/gemini-2.0-flash" });
    
    // Try to generate some content
    const result = await model.generateContent("Hello, this is a test message");
    const response = await result.response;
    const text = response.text();
    
    console.log('API key is valid. Test response:', text.substring(0, 100) + '...');
  } catch (error) {
    console.error('API key test failed:', error.message);
  }
}

testApiKey();