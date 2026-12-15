import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const SPRING = { type: 'spring', stiffness: 600, damping: 50, mass: 1 };
const RADIUS = 18;

export default function CardSplitAccordion({ items, className = '' }) {
  const [openId, setOpenId] = useState(null);
  const openIndex = items.findIndex(item => item.id === openId);
  const total = items.length;

  return (
    <div className={`split-accordion ${className}`}>
      {items.map((item, index) => {
        const isOpen = index === openIndex;
        const isFirst = index === 0;
        const isLast = index === total - 1;
        const isBeforeOpen = index === openIndex - 1;
        const isAfterOpen = index === openIndex + 1;
        const isAlone = (isAfterOpen && isLast) || (isBeforeOpen && isFirst);

        const borderTopWidth = isFirst || isAfterOpen || isOpen ? 1 : 0;
        const borderBottomWidth = isLast || isBeforeOpen || isOpen ? 1 : 0;

        let borderTopLeftRadius = 0;
        let borderTopRightRadius = 0;
        let borderBottomLeftRadius = 0;
        let borderBottomRightRadius = 0;

        if (isOpen || isAlone) {
          borderTopLeftRadius = RADIUS;
          borderTopRightRadius = RADIUS;
          borderBottomLeftRadius = RADIUS;
          borderBottomRightRadius = RADIUS;
        } else if (isBeforeOpen) {
          borderBottomLeftRadius = RADIUS;
          borderBottomRightRadius = RADIUS;
        } else if (isAfterOpen) {
          borderTopLeftRadius = RADIUS;
          borderTopRightRadius = RADIUS;
        } else if (isFirst) {
          borderTopLeftRadius = RADIUS;
          borderTopRightRadius = RADIUS;
        } else if (isLast) {
          borderBottomLeftRadius = RADIUS;
          borderBottomRightRadius = RADIUS;
        }

        return (
          <div
            key={item.id}
            className={`split-item ${isOpen ? 'is-open' : ''}`}
            style={{
              borderTopWidth,
              borderBottomWidth,
              borderLeftWidth: 1,
              borderRightWidth: 1,
              borderTopLeftRadius,
              borderTopRightRadius,
              borderBottomLeftRadius,
              borderBottomRightRadius,
            }}
          >
            <button
              type="button"
              className="split-item-head"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
            >
              <span className="split-item-icon">{item.icon}</span>
              <span className="split-item-title">{item.title}</span>
              <ChevronDown className={`split-chevron ${isOpen ? 'open' : ''}`} size={16} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  className="split-item-body"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={SPRING}
                >
                  <div className="split-item-inner">{item.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
