import React, { useRef, useEffect } from 'react';
import UserMessage from './UserMessage';
import AssistantMessage from './AssistantMessage';
import ChatComposer from './ChatComposer';
import { MOCK_HAIRSTYLES } from '../../assets/data/mockData';

export default function ChatWindow({
  messages = [],
  isTyping = false,
  onSendMessage,
  onUploadPhoto,
}) {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="flex flex-col w-full min-h-full justify-between">
      {/* Open Stream Area */}
      <div className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-4 py-4 space-y-6">
        {messages.map((msg) => {
          if (msg.sender === 'user') {
            return <UserMessage key={msg.id} message={msg} />;
          }
          const attachedHairstyle = msg.attachedHairstyleId
            ? MOCK_HAIRSTYLES.find((h) => h.id === msg.attachedHairstyleId)
            : null;
          return <AssistantMessage key={msg.id} message={msg} attachedHairstyle={attachedHairstyle} />;
        })}

        {/* Thinking Placeholder Indicator */}
        {isTyping && (
          <div className="my-4 animate-fade-in">
            <span className="text-sm font-medium text-text-muted animate-pulse select-none">
              Thinking
            </span>
          </div>
        )}

        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Bottom Docked Composer (tanpa Saran Cepat) */}
      <div className="sticky bottom-0 w-full pt-2 pb-3 bg-gradient-to-t from-surface via-surface/95 to-transparent backdrop-blur-[2px]">
        <div className="max-w-3xl mx-auto px-3">
          <ChatComposer
            onSendMessage={onSendMessage}
            onUploadPhoto={onUploadPhoto}
            disabled={isTyping}
          />
        </div>
      </div>
    </div>
  );
}
