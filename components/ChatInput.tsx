import React, { useState, useRef, useEffect } from 'react';
import { SendIcon, AttachmentIcon, CameraIcon, MicrophoneIcon } from './Icons';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  onSendFile: (file: File) => void;
  isLoading: boolean;
}

export const ChatInput = ({ onSendMessage, onSendFile, isLoading }: ChatInputProps) => {
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaCaptureRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = 200; // 5 lines of text approx
      textareaRef.current.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    }
  }, [input]);

  useEffect(() => {
    if (showCamera && videoRef.current && !stream) {
      initCamera();
    }
    
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [showCamera]);

  const initCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Could not access camera. Please ensure you have given permission.');
      setShowCamera(false);
    }
  };

  const captureImage = () => {
    if (videoRef.current && stream) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const imageFile = new File([blob], `camera-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
            setSelectedFile(imageFile);
            // Stop camera and hide camera view
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
            setShowCamera(false);
          }
        }, 'image/jpeg', 0.95);
      }
    }
  };

  const closeCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFile && !isLoading) {
      onSendFile(selectedFile);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } else if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Accept all common document types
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
      
      if (!validTypes.includes(file.type)) {
        alert('Please select a valid file (Images, PDF, TXT, CSV, DOC, DOCX, XLS, XLSX, PPT, PPTX)');
        return;
      }
      
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10MB limit');
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openCamera = () => {
    setShowCamera(true);
  };

  const triggerMediaCapture = (type: 'image' | 'environment') => {
    if (mediaCaptureRef.current) {
      mediaCaptureRef.current.accept = 'image/*';
      mediaCaptureRef.current.capture = type;
      mediaCaptureRef.current.click();
    }
  };

  const startRecording = () => {
    // Check if browser supports speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in your browser. Please try Chrome or Edge.');
      return;
    }
    
    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = false;
    recognitionInstance.interimResults = false;
    recognitionInstance.lang = 'en-US';
    
    recognitionInstance.onstart = () => {
      setIsRecording(true);
    };
    
    recognitionInstance.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
    };
    
    recognitionInstance.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      alert('Speech recognition error: ' + event.error);
      setIsRecording(false);
    };
    
    recognitionInstance.onend = () => {
      setIsRecording(false);
    };
    
    setRecognition(recognitionInstance);
    recognitionInstance.start();
  };

  const stopRecording = () => {
    if (recognition && isRecording) {
      recognition.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  // If camera is open, show camera view
  if (showCamera) {
    return (
      <div className="bg-gray-900/70 backdrop-blur-sm p-4 border-t border-gray-700 sticky bottom-0">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-bold">Camera</h3>
              <button 
                onClick={closeCamera}
                className="text-gray-400 hover:text-white"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="relative">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-auto max-h-96 rounded-lg"
              />
              <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                <button
                  onClick={captureImage}
                  className="bg-white rounded-full p-2 shadow-lg hover:bg-gray-100"
                  aria-label="Capture image"
                >
                  <div className="bg-red-500 rounded-full w-12 h-12"></div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/70 backdrop-blur-sm p-4 border-t border-gray-700 sticky bottom-0">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex flex-col">
        {selectedFile && (
          <div className="flex items-center justify-between bg-gray-800 rounded-lg p-2 mb-2">
            <div className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-gray-300 truncate max-w-xs">{selectedFile.name}</span>
            </div>
            <button 
              type="button" 
              onClick={removeFile}
              className="text-gray-400 hover:text-white"
              disabled={isLoading}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        
        <div className="flex items-end space-x-3">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
            disabled={isLoading}
          />
          
          <input
            type="file"
            ref={mediaCaptureRef}
            className="hidden"
            onChange={handleFileChange}
            disabled={isLoading}
          />
          
          <div className="flex space-x-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-gray-700 text-gray-300 p-3 rounded-full hover:bg-gray-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex-shrink-0"
              disabled={isLoading}
              aria-label="Attach file"
            >
              <AttachmentIcon />
            </button>
            
            <button
              type="button"
              onClick={openCamera}
              className="bg-gray-700 text-gray-300 p-3 rounded-full hover:bg-gray-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex-shrink-0"
              disabled={isLoading}
              aria-label="Capture image"
            >
              <CameraIcon />
            </button>
            
            <button
              type="button"
              onClick={toggleRecording}
              className={`${isRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-700'} text-white p-3 rounded-full hover:bg-red-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex-shrink-0`}
              disabled={isLoading}
              aria-label={isRecording ? "Stop recording" : "Record voice"}
            >
              <MicrophoneIcon />
            </button>
          </div>
          
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={selectedFile ? `Processing ${selectedFile.name}...` : "Ask a technical question, attach a file, or use voice input..."}
            rows={1}
            className="flex-1 bg-gray-800 border border-gray-700 text-gray-200 rounded-xl p-3 resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder-gray-500 transition-all duration-200"
            disabled={isLoading || !!selectedFile || isRecording}
          />
          
          <button
            type="submit"
            disabled={isLoading || (!input.trim() && !selectedFile) || isRecording}
            className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex-shrink-0"
            aria-label={selectedFile ? "Process file" : "Send message"}
          >
            <SendIcon />
          </button>
        </div>
      </form>
    </div>
  );
};