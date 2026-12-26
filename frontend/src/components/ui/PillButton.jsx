import React from 'react';

export default function PillButton({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost'
  size = 'md', // 'sm' | 'md' | 'lg'
  icon = null,
  iconPosition = 'left',
  onClick,
  disabled = false,
  type = 'button',
  className = '',
  as = 'button',
  ...props
}) {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';

  const sizeClasses = {
    sm: 'text-xs px-4 py-2 gap-1.5',
    md: 'text-sm px-6 py-3 gap-2',
    lg: 'text-base px-8 py-3.5 gap-2.5',
  };

  const variantClasses = {
    primary: 'bg-primary text-on-primary hover:bg-primary-container shadow-pill-cta hover:scale-[1.02] font-semibold',
    secondary: 'bg-surface-mint text-primary hover:bg-surface-mint/80 shadow-sm hover:scale-[1.01]',
    mint: 'bg-surface-mint text-primary hover:bg-surface-mint/80 border border-primary/25 shadow-sm hover:scale-[1.01]',
    outline: 'border border-border bg-surface-raised text-text-primary hover:bg-surface-mint/40 hover:border-primary/50 shadow-sm',
    ghost: 'text-primary hover:bg-surface-mint/60',
  };

  const combinedClasses = `${baseClasses} ${sizeClasses[size] || sizeClasses.md} ${variantClasses[variant] || variantClasses.primary} ${className}`;

  const Component = as;

  return (
    <Component
      type={as === 'button' ? type : undefined}
      className={combinedClasses}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {icon && iconPosition === 'left' && (
        <span className="material-symbols-outlined text-[18px] shrink-0">{icon}</span>
      )}
      <span>{children}</span>
      {icon && iconPosition === 'right' && (
        <span className="material-symbols-outlined text-[18px] shrink-0">{icon}</span>
      )}
    </Component>
  );
}
