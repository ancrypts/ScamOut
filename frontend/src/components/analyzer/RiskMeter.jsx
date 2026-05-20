import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export const RiskMeter = ({ score, category, size = 'lg' }) => {
  const [animatedScore, setAnimatedScore] = useState(0);
  
  const sizes = {
    sm: { width: 120, height: 120, strokeWidth: 8 },
    md: { width: 160, height: 160, strokeWidth: 10 },
    lg: { width: 200, height: 200, strokeWidth: 12 },
  };

  const { width, height, strokeWidth } = sizes[size];
  const radius = (width - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedScore / 100) * circumference;

  const getColor = () => {
    if (score <= 30) return { main: '#22c55e', glow: 'rgba(34, 197, 94, 0.4)' };
    if (score <= 60) return { main: '#fbbf24', glow: 'rgba(251, 191, 36, 0.4)' };
    return { main: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)' };
  };

  const colors = getColor();

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 100);
    return () => clearTimeout(timer);
  }, [score]);

  const getCategoryLabel = () => {
    switch (category) {
      case 'Safe':
        return { text: 'SAFE', class: 'text-safe' };
      case 'Suspicious':
        return { text: 'SUSPICIOUS', class: 'text-warning' };
      case 'High Risk':
        return { text: 'HIGH RISK', class: 'text-danger' };
      default:
        return { text: category.toUpperCase(), class: 'text-gray-400' };
    }
  };

  const categoryLabel = getCategoryLabel();

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width, height }}>
        <svg width={width} height={height} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={width / 2}
            cy={height / 2}
            r={radius}
            fill="transparent"
            stroke="#1a1a1a"
            strokeWidth={strokeWidth}
          />
          
          {/* Progress circle */}
          <motion.circle
            cx={width / 2}
            cy={height / 2}
            r={radius}
            fill="transparent"
            stroke={colors.main}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            style={{
              filter: `drop-shadow(0 0 10px ${colors.glow})`,
            }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-5xl font-bold text-white"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            {Math.round(animatedScore)}
          </motion.span>
          <span className="text-gray-400 text-sm">Risk Score</span>
        </div>
      </div>

      {/* Category Badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.3 }}
        className={`mt-4 px-6 py-2 rounded-full text-lg font-semibold ${categoryLabel.class}`}
        style={{
          backgroundColor: `${colors.main}20`,
          border: `1px solid ${colors.main}40`,
        }}
      >
        {categoryLabel.text}
      </motion.div>
    </div>
  );
};