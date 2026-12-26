import React from 'react';

export default function UserMessage({ message }) {
  return (
    <div className="flex justify-end my-4 animate-fade-in">
      <div className="max-w-[85%] sm:max-w-[70%] bg-surface-raised text-text-primary border border-border/80 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-sm space-y-2.5">
        {message.filePreview && (
          <div className="rounded-xl overflow-hidden border border-border mb-2 bg-black/40 flex items-center justify-center p-1">
            <img
              src={message.filePreview}
              alt={message.fileName || "Foto pengguna"}
              className="max-h-64 sm:max-h-72 w-auto max-w-full object-contain rounded-lg"
            />
          </div>
        )}
        <p className="text-[14px] sm:text-[15px] leading-relaxed whitespace-pre-wrap font-normal">
          {message.text}
        </p>
        <span className="block text-[11px] text-text-muted text-right font-mono">
          {message.timestamp}
        </span>
      </div>
    </div>
  );
}
