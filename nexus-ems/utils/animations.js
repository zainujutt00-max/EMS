// Enterprise Standard Easing
export const TRANSITION_EASE = [0.25, 0.1, 0.25, 1.0]; // Cubic Bezier for smooth "Apple-like" motion
export const DURATION_FAST = 0.2;
export const DURATION_NORMAL = 0.4;
export const DURATION_SLOW = 0.6;

// Page Transitions (Fade + Slide Up)
export const pageVariants = {
  initial: { 
    opacity: 0, 
    y: 10,
    filter: 'blur(4px)' 
  },
  animate: { 
    opacity: 1, 
    y: 0,
    filter: 'blur(0px)',
    transition: { 
      duration: DURATION_NORMAL, 
      ease: TRANSITION_EASE 
    }
  },
  exit: { 
    opacity: 0, 
    y: -10,
    filter: 'blur(4px)',
    transition: { 
      duration: DURATION_FAST, 
      ease: 'easeIn' 
    }
  }
};

// Staggered Container (for Lists, Tables, Forms)
export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.1
    }
  }
};

// Item Variants (Children of Staggered Container)
export const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: DURATION_NORMAL, 
      ease: TRANSITION_EASE 
    }
  }
};

// Card Hover Effect (Subtle Elevation)
export const cardHoverVariants = {
  rest: { 
    scale: 1, 
    boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)" 
  },
  hover: { 
    scale: 1.01, 
    y: -4,
    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
    transition: { 
      duration: DURATION_FAST, 
      ease: 'easeOut' 
    }
  }
};

// Error Shake Animation
export const shakeVariants = {
  idle: { x: 0 },
  error: {
    x: [0, -10, 10, -10, 10, 0],
    transition: {
      duration: 0.4,
      type: "spring", 
      stiffness: 500, 
      damping: 15 
    }
  }
};

// Logo/Icon Scale Animation
export const logoVariants = {
  initial: { scale: 0.8, opacity: 0 },
  animate: { 
    scale: 1, 
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 200,
      damping: 20
    }
  }
};
