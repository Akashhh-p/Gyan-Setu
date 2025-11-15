import React, { useState } from 'react';
import { ChatMessage } from '../types';
import { UserIcon, BotIcon } from './Icons';

// Fix: Define a separate props interface for CodeBlock to allow for React's special props like `key`.
interface CodeBlockProps {
  language: string;
  code: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="bg-gray-800 rounded-md my-4">
      <div className="flex justify-between items-center px-4 py-2 bg-gray-900/50 rounded-t-md text-xs">
        <span className="text-gray-400 font-sans">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="text-gray-400 hover:text-white transition-colors font-medium"
        >
          {copied ? 'Copied!' : 'Copy code'}
        </button>
      </div>
      <pre className="p-4 text-sm overflow-x-auto text-white">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const ContentRenderer: React.FC<{ content: string }> = ({ content }) => {
  // Split content into parts, preserving code blocks
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null;
        
        // Check if this part is a code block
        const codeBlockMatch = part.match(/^```(\w*)\n([\s\S]*?)```$/);
        if (codeBlockMatch) {
          const language = codeBlockMatch[1];
          const code = codeBlockMatch[2];
          return <CodeBlock key={index} language={language} code={code} />;
        } else {
          // Simple approach: just make headings and subheadings bold
          // Split by newlines and process each line
          const lines = part.split('\n');
          
          return (
            <div key={index}>
              {lines.map((line, lineIndex) => {
                // Check for main headings (# Heading)
                if (line.startsWith('# ') && !line.startsWith('##')) {
                  const headingText = line.substring(2);
                  return (
                    <div key={lineIndex} className="my-2">
                      <strong className="font-bold text-lg">{headingText}</strong>
                    </div>
                  );
                } 
                // Check for subheadings (## Subheading)
                else if (line.startsWith('## ')) {
                  const subheadingText = line.substring(3);
                  return (
                    <div key={lineIndex} className="my-1">
                      <strong className="font-bold">{subheadingText}</strong>
                    </div>
                  );
                }
                // Check for bold text (**bold**)
                else if (line.includes('**')) {
                  // Replace **text** with <strong>text</strong>
                  const formattedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>');
                  return (
                    <div 
                      key={lineIndex} 
                      className="mb-2"
                      dangerouslySetInnerHTML={{ __html: formattedLine }}
                    />
                  );
                }
                // Regular line
                else if (line.trim() !== '') {
                  return (
                    <div key={lineIndex} className="mb-2">
                      {line}
                    </div>
                  );
                }
                // Empty line
                else {
                  return <br key={lineIndex} />;
                }
              })}
            </div>
          );
        }
      })}
    </>
  );
};

// Fix: Define a separate props interface for Message to resolve a similar `key` prop issue when used in ChatWindow.
interface MessageProps {
  message: ChatMessage;
}

export const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start gap-3 my-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center text-white">
          <BotIcon />
        </div>
      )}
      <div
        className={`max-w-xl md:max-w-2xl lg:max-w-3xl px-4 py-3 rounded-xl shadow-md ${
          isUser
            ? 'bg-blue-600 text-white'
            : 'bg-gray-700 text-gray-200'
        }`}
      >
        <div className="whitespace-pre-wrap break-words leading-relaxed">
            <ContentRenderer content={message.content} />
        </div>
      </div>
       {isUser && (
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white">
          <UserIcon />
        </div>
      )}
    </div>
  );
};