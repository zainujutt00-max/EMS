import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const Select = ({ label, options, error, className = '', value, placeholder = "Select...", ...props }) => {
  const [isFocused, setIsFocused] = useState(false);
  // Select always floats to ensure label doesn't overlap the selected value
  const isFloating = true;

  return (
    <div className="w-full relative mb-5 pt-1">
      <div className="relative group">
        {/* Floating Label */}
        <label
          className={`absolute pointer-events-none transition-all duration-200 ease-out origin-[0] left-0 -top-3.5 text-xs font-semibold text-primary-600
            ${error ? '!text-red-500' : ''}
          `}
        >
          {label}
        </label>

        <div className="relative">
          <select
            {...props}
            value={value}
            onFocus={(e) => { setIsFocused(true); props.onFocus?.(e); }}
            onBlur={(e) => { setIsFocused(false); props.onBlur?.(e); }}
            className={`
              w-full bg-transparent border-b border-slate-300 py-2.5 outline-none transition-colors duration-200 appearance-none cursor-pointer
              ${error ? 'border-red-300 text-red-900' : 'text-slate-900 hover:border-slate-400'}
              ${isFocused ? '!border-primary-500' : ''}
              ${value === '' ? 'text-slate-500' : 'text-slate-900'}
              ${className}
            `}
          >
            <option value="" disabled>{placeholder}</option>
            {options && options.length > 0 ? (
              options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            ) : (
              <option value="" disabled>No options available</option>
            )}
          </select>
          
          <ChevronDown size={16} className={`absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${isFocused ? 'text-primary-600' : 'text-slate-400'}`} />
        </div>

        {/* Animated Bottom Highlight */}
        <motion.div 
          initial={{ scaleX: 0 }}
          animate={{ scaleX: isFocused && !error ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="absolute bottom-0 left-0 h-[2px] w-full bg-primary-600 origin-center"
        />
      </div>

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

export default Select;