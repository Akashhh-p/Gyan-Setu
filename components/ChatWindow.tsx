
import React, { useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { Message } from './Message';
import { LoadingIcon, BotIcon } from './Icons';

interface ChatWindowProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export const ChatWindow = ({ messages, isLoading }: ChatWindowProps) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    return (
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
                {messages.map((msg) => (
                    <Message key={msg.id} message={msg} />
                ))}
                {isLoading && (
                    <div className="flex items-start gap-3 my-6 justify-start">
                         <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center text-white">
                           <BotIcon />
                         </div>
                         <div className="max-w-lg px-4 py-3 rounded-xl shadow-md bg-gray-700">
                           <LoadingIcon />
                         </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
        </div>
    );
};
