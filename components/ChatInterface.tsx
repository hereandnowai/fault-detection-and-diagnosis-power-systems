import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, FaultAnalysisResult } from '../types';
import { getChatResponseStream } from '../services/geminiService';
import { Send, Bot } from 'lucide-react';
import { GenerateContentResponse } from '@google/genai';

interface ChatInterfaceProps {
  faultHistory: FaultAnalysisResult[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ faultHistory }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
        let question = input;
        if (input.toLowerCase().includes('fault history')) {
            const historyText = faultHistory.length > 0 
                ? `Here is the fault history:\n\n${faultHistory.map((f, i) => `Fault ${i+1}: ${f.faultType} - ${f.statusSummary}`).join('\n')}`
                : "There is no fault history recorded in this session.";
            question = `${input}\n\nSystem Knowledge: ${historyText}`;
        }

        const stream = await getChatResponseStream(newMessages, question);
        let modelResponse = '';
        setMessages(prev => [...prev, { role: 'model', content: '' }]);

        for await (const chunk of stream) {
            const chunkText = chunk.text;
            modelResponse += chunkText;
            setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1].content = modelResponse;
                return updated;
            });
        }

    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I couldn't get a response. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-base-100">
      <div className="flex-grow p-4 space-y-4 overflow-y-auto">
        {messages.length === 0 && (
            <div className="text-center text-base-content-secondary mt-8 flex flex-col items-center justify-center">
                <img src="https://raw.githubusercontent.com/hereandnowai/images/refs/heads/main/logos/caramel.jpeg" alt="Chatbot" className="w-20 h-20 mx-auto rounded-full shadow-md" />
                <p className="mt-4 font-semibold text-base-content">AI Assistant</p>
                <p className="text-sm">Ask me about power systems, faults, or safety.</p>
                <p className="text-xs mt-4 p-2 bg-base-200 rounded-lg">e.g., "What causes a short circuit?" or "Show me fault history."</p>
            </div>
        )}
        {messages.map((msg, index) => (
            <div key={index}>
                {msg.role === 'user' ? (
                    <div className="flex justify-end">
                        <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl bg-brand-primary text-brand-secondary">
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-end gap-2">
                        <img src="https://raw.githubusercontent.com/hereandnowai/images/refs/heads/main/logos/caramel-face.jpeg" alt="Chatbot Avatar" className="h-8 w-8 rounded-full" />
                        <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl bg-base-200 text-base-content">
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                    </div>
                )}
            </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-base-300">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a question..."
            disabled={isLoading}
            className="flex-grow p-2 rounded-lg border border-base-300 focus:ring-brand-secondary focus:border-brand-secondary bg-base-200"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="p-2 rounded-full bg-brand-secondary text-white hover:bg-opacity-80 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;