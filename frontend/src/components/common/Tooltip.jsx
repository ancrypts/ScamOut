import React from 'react';

export const Tooltip = ({ content, children, position = 'top' }) => {
  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div className="relative inline-block group">
      {children}
      <div
        className={`
          absolute ${positions[position]}
          px-3 py-2 text-sm
          bg-dark-card border border-dark-border rounded-lg
          shadow-xl whitespace-nowrap
          opacity-0 pointer-events-none
          group-hover:opacity-100 group-hover:pointer-events-auto
          transition-opacity duration-200
          z-50
        `}
      >
        {content}
      </div>
    </div>
  );
};