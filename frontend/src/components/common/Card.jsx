import React from 'react';
import { motion } from 'framer-motion';

export const Card = ({
  children,
  className = '',
  hover = false,
  glow = false,
  padding = true,
  ...props
}) => {
  return (
    <motion.div
      className={`
        bg-dark-card/80 backdrop-blur-xl 
        border border-dark-border rounded-2xl
        ${padding ? 'p-6' : ''}
        ${hover ? 'hover:border-primary/30 transition-all duration-300 cursor-pointer' : ''}
        ${glow ? 'shadow-lg shadow-primary/10' : 'shadow-lg shadow-black/20'}
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`mb-4 ${className}`}>{children}</div>
);

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-xl font-semibold text-white ${className}`}>{children}</h3>
);

export const CardDescription = ({ children, className = '' }) => (
  <p className={`text-gray-400 text-sm mt-1 ${className}`}>{children}</p>
);

export const CardContent = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`mt-4 pt-4 border-t border-dark-border ${className}`}>{children}</div>
);