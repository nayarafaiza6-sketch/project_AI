import React from 'react';

export default function Badge({
  children,
  variant = 'mint', // 'mint' | 'neutral' | 'dark' | 'success' | 'warning'
  size = 'sm', // 'xs' | 'sm' | 'md'
  icon = null,
  className = '',
}) {
  const variantClasses = {
    mint: 'bg-surface-mint text-primary-container font-medium',
    neutral: 'bg-surface-container text-text-secondary',
    dark: 'bg-[#101714] text-white',
    success: 'bg-[#247A56]/15 text-success font-semibold',
    warning: 'bg-[#A86C1F]/15 text-warning font-semibold',
  };

  const sizeClasses = {
    xs: 'text-[11px] px-2 py-0.5 gap-1',
    sm: 'text-xs px-2.5 py-1 gap-1.5',
    md: 'text-sm px-3.5 py-1.5 gap-2',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full tracking-tight ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
    >
      {icon && <span className="material-symbols-outlined text-[14px] shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
