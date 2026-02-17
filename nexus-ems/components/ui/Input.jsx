import React, { useState } from 'react';
import { motion } from 'framer-motion';

const Input = ({ label, error, icon, className = '', value, ...props }) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value !== undefined && value !== null && String(value).length > 0;

  // Determine if label should float (includes placeholder check to prevent overlap)
  const isFloating = isFocused || hasValue || props.type === 'date' || props.type === 'time' || !!props.placeholder;

  return (
    <div className="w-full relative mb-5 pt-1">
      <div className="relative group">
        {/* Icon Container */}
        {icon && (
          <div className={`absolute left-0 top-2.5 transition-colors duration-200 ${isFocused ? 'text-primary-600' : 'text-slate-400'}`}>
            {icon}
          </div>
        )}

        {/* Floating Label */}
        <label
          className={`absolute pointer-events-none transition-all duration-200 ease-out origin-[0]
            ${icon ? 'left-8' : 'left-0'}
            ${isFloating 
              ? '-top-3.5 text-xs font-semibold text-primary-600 scale-100' 
              : 'top-2.5 text-sm text-slate-500'
            }
            ${error ? '!text-red-500' : ''}
          `}
        >
          {label}
        </label>

        {/* Input Field */}
        <input
          {...props}
          value={value}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          className={`
            w-full bg-transparent border-b border-slate-300 py-2.5 outline-none transition-colors duration-200
            ${icon ? 'pl-8' : ''}
            ${error ? 'border-red-300 text-red-900 placeholder-red-300' : 'text-slate-900 hover:border-slate-400'}
            ${isFocused ? '!border-primary-500' : ''}
            ${className}
          `}
        />

        {/* Animated Bottom Highlight */}
        <motion.div 
          initial={{ scaleX: 0 }}
          animate={{ scaleX: isFocused && !error ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="absolute bottom-0 left-0 h-[2px] w-full bg-primary-600 origin-center"
        />
      </div>

      {/* Error Message */}
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute text-xs text-red-500 mt-1 font-medium flex items-center"
        >
          <span className="w-1 h-1 bg-red-500 rounded-full mr-1.5" />
          {error}
        </motion.p>
      )}
    </div>
  );
};

export default Input;