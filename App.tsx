import React, { useState } from 'react';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';
import { ChatMessage } from './types';

const initialMessage: ChatMessage = {
  id: 'initial-ai-message',
  role: 'model',
  content: "Hello! I'm GYAN SETU, your comprehensive university assistant. I can help with technical questions, debug code, plan your study schedule, prepare you for exams, and even offer career advice. How can I assist you today?",
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleClearChat = () => {
    setMessages([initialMessage]);
  };

  const handleSendMessage = async (message: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:3002/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          history: messages
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: data.content,
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessageContent = error instanceof Error ? error.message : "An unknown error occurred.";
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: `Sorry, I encountered an error. Please try again.\n\nDetails: ${errorMessageContent}`,
      }
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendFile = async (file: File) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: `Processing file: ${file.name}`,
    };
    setMessages(prev => [...prev, userMessage]);
    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('http://localhost:3002/api/process-file', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: result.content || result.text || "File processed successfully. Here's the extracted information:\n\n" + JSON.stringify(result, null, 2),
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error processing file:", error);
      const errorMessageContent = error instanceof Error ? error.message : "Failed to process file. Please try again.";
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: `Sorry, I encountered an error while processing your file. Please try again.\n\nDetails: ${errorMessageContent}`,
      }
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-200 font-sans">
      <nav className="bg-gray-800 p-4 shadow-md z-10 border-b border-gray-700 flex-shrink-0">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold text-white">Gyan Setu AI System</h1>
          <button
            onClick={handleClearChat}
            className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Clear Chat
          </button>
        </div>
      </nav>
      
      <ChatWindow messages={messages} isLoading={isLoading || isProcessing} />
      <ChatInput 
        onSendMessage={handleSendMessage} 
        onSendFile={handleSendFile}
        isLoading={isLoading || isProcessing} 
      />
    </div>
  );
};

export default App;