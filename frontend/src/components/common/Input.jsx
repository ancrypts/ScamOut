import React, { forwardRef } from 'react';

export const Input = forwardRef(({
  label,
  error,
  icon,
  className = '',
  type = 'text',
  ...props
}, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          type={type}
          className={`
            w-full px-4 py-3 bg-dark-lighter border rounded-xl
            text-white placeholder-gray-500
            focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30
            transition-all duration-200
            ${icon ? 'pl-11' : ''}
            ${error ? 'border-danger' : 'border-dark-border'}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-danger">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export const TextArea = forwardRef(({
  label,
  error,
  className = '',
  rows = 4,
  ...props
}, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        rows={rows}
        className={`
          w-full px-4 py-3 bg-dark-lighter border rounded-xl
          text-white placeholder-gray-500
          focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30
          transition-all duration-200 resize-none
          ${error ? 'border-danger' : 'border-dark-border'}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-sm text-danger">{error}</p>
      )}
    </div>
  );
});

TextArea.displayName = 'TextArea';