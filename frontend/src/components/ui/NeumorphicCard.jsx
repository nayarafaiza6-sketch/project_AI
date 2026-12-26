import React from 'react';
import { motion } from 'framer-motion';

export default function NeumorphicCard({
  children,
  elevation = 'flat', // 'flat' | 'raised' | 'inset'
  rounded = 'card', // 'card' (24px) | 'card-lg' (28px) | 'full'
  className = '',
  animate = true,
  hoverEffect = true,
  ...props
}) {
  const elevationClasses = {
    flat: 'bg-surface shadow-neumorphic-flat border border-border/40',
    raised: 'bg-surface-raised shadow-neumorphic-raised border border-border/60',
    inset: 'bg-surface-container-low shadow-neumorphic-inset border border-border/40',
  };

  const roundedClasses = {
    card: 'rounded-card',
    'card-lg': 'rounded-card-lg',
    full: 'rounded-full',
  };

  const motionProps = animate ? {
    initial: { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-30px' },
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
  } : {};

  const hoverProps = hoverEffect ? {
    whileHover: { y: -4, transition: { duration: 0.2, ease: 'easeOut' } }
  } : {};

  return (
    <motion.div
      {...motionProps}
      {...hoverProps}
      className={`${elevationClasses[elevation] || elevationClasses.flat} ${roundedClasses[rounded] || roundedClasses.card} transition-shadow duration-200 ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
