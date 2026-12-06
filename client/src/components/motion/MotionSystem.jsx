import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

/**
 * Apple / Linear inspired motion design tokens
 */
export const APPLE_EASE = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.8
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 280,
  damping: 26
};

export const PAGE_TRANSITION = {
  duration: 0.24,
  ease: APPLE_EASE
};

/**
 * PageTransition: Smooth fade + subtle translate-Y for route changes
 */
export const PageTransition = ({ children, className = '', style = {} }) => (
  <motion.div
    className={className}
    style={style}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={PAGE_TRANSITION}
  >
    {children}
  </motion.div>
);

/**
 * StaggerContainer: Orchestrates staggered entrance for grids & lists
 */
export const StaggerContainer = ({
  children,
  className = '',
  style = {},
  stagger = 0.045,
  delayChildren = 0.02
}) => (
  <motion.div
    className={className}
    style={style}
    initial="hidden"
    animate="visible"
    variants={{
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: stagger,
          delayChildren
        }
      }
    }}
  >
    {children}
  </motion.div>
);

/**
 * StaggerItem: Child wrapper inside StaggerContainer
 */
export const StaggerItem = ({ children, className = '', style = {} }) => (
  <motion.div
    className={className}
    style={style}
    variants={{
      hidden: { opacity: 0, y: 12 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.28, ease: APPLE_EASE }
      }
    }}
  >
    {children}
  </motion.div>
);

/**
 * FadeIn: Clean opacity + optional subtle rise
 */
export const FadeIn = ({ children, delay = 0, duration = 0.28, className = '', style = {} }) => (
  <motion.div
    className={className}
    style={style}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration, delay, ease: APPLE_EASE }}
  >
    {children}
  </motion.div>
);

/**
 * SlideUp: Smooth slide-up reveal for sections, panels, and cards
 */
export const SlideUp = ({ children, delay = 0, distance = 14, className = '', style = {} }) => (
  <motion.div
    className={className}
    style={style}
    initial={{ opacity: 0, y: distance }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.34, delay, ease: APPLE_EASE }}
  >
    {children}
  </motion.div>
);

/**
 * AnimatedCard: Subtle hover elevation and gentle press feel
 */
export const AnimatedCard = ({ children, className = '', style = {}, onClick, hoverLift = -3 }) => (
  <motion.div
    className={className}
    style={style}
    onClick={onClick}
    whileHover={{ y: hoverLift, transition: { duration: 0.2, ease: APPLE_EASE } }}
    whileTap={onClick ? { scale: 0.99 } : undefined}
  >
    {children}
  </motion.div>
);

/**
 * AnimatedButton: Apple/Linear tactile press feedback
 */
export const AnimatedButton = ({
  children,
  className = '',
  style = {},
  onClick,
  type = 'button',
  disabled = false,
  title,
  ariaLabel
}) => (
  <motion.button
    type={type}
    className={className}
    style={style}
    onClick={onClick}
    disabled={disabled}
    title={title}
    aria-label={ariaLabel}
    whileHover={disabled ? undefined : { y: -1 }}
    whileTap={disabled ? undefined : { scale: 0.96 }}
    transition={SPRING_SNAPPY}
  >
    {children}
  </motion.button>
);

/**
 * AnimatedDropdown: Smooth pop-in dropdown menu
 */
export const AnimatedDropdown = ({ isOpen, children, className = '', style = {} }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        className={className}
        style={{ transformOrigin: 'top right', ...style }}
        initial={{ opacity: 0, y: -8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6, scale: 0.96 }}
        transition={{ duration: 0.18, ease: APPLE_EASE }}
      >
        {children}
      </motion.div>
    )}
  </AnimatePresence>
);
