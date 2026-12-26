import React, { useState } from 'react';

export default function Accordion({ items = [], allowMultiple = false }) {
  const [openIndexes, setOpenIndexes] = useState([0]); // Default open first

  const toggleIndex = (idx) => {
    if (allowMultiple) {
      if (openIndexes.includes(idx)) {
        setOpenIndexes(openIndexes.filter((i) => i !== idx));
      } else {
        setOpenIndexes([...openIndexes, idx]);
      }
    } else {
      setOpenIndexes(openIndexes.includes(idx) ? [] : [idx]);
    }
  };

  return (
    <div className="space-y-4">
      {items.map((item, idx) => {
        const isOpen = openIndexes.includes(idx);
        return (
          <div
            key={idx}
            className="rounded-card bg-surface shadow-neumorphic-flat border border-border/50 overflow-hidden transition-all duration-200"
          >
            <button
              type="button"
              onClick={() => toggleIndex(idx)}
              aria-expanded={isOpen}
              className="w-full px-6 py-4.5 flex items-center justify-between text-left gap-4 hover:bg-surface-raised transition-colors cursor-pointer"
            >
              <span className="font-heading font-semibold text-base text-text-primary">
                {item.question}
              </span>
              <span
                className={`material-symbols-outlined text-primary text-[22px] transition-transform duration-200 shrink-0 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>
            {isOpen && (
              <div className="px-6 pb-5 pt-1 text-text-secondary text-sm leading-relaxed border-t border-border/30">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
