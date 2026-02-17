import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Modal = ({ isOpen, onClose, title, children }) => {
  // Lock body scroll when modal is open to prevent background scrolling
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Use React Portal to render the modal at the document body level.
  // This breaks it out of the DOM hierarchy, preventing parent styles (like transforms, overflow, or z-index)
  // from clipping or mispositioning the fixed modal.
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop - High Z-index (z-60) to ensure it covers the sidebar (z-50) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Modal Container Wrapper - Handles centering and scrolling */}
          <div className="fixed inset-0 z-[70] overflow-y-auto overflow-x-hidden">
            <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
              
              {/* Invisible Click Overlay - Ensures clicking outside the actual modal card closes it */}
              <div 
                className="fixed inset-0 transition-opacity" 
                aria-hidden="true" 
                onClick={onClose}
              />

              {/* Modal Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ 
                  type: "spring", 
                  damping: 25, 
                  stiffness: 300,
                  duration: 0.3 
                }}
                className="relative w-full max-w-xl transform rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 flex flex-col max-h-[85vh] border border-slate-100"
                onClick={(e) => e.stopPropagation()} // Prevent clicks inside modal from closing it
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
              >
                {/* Header - Sticky to ensure close button is always visible */}
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 shrink-0 bg-white rounded-t-2xl z-10">
                  <h3 className="text-lg font-bold leading-6 text-slate-900" id="modal-title">
                    {title}
                  </h3>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                  >
                    <span className="sr-only">Close</span>
                    <X size={20} />
                  </button>
                </div>

                {/* Content - Scrollable area for form fields */}
                <div className="px-6 py-6 overflow-y-auto custom-scrollbar">
                  {children}
                </div>
              </motion.div>
            </div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default Modal;