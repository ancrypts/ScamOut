import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck, ShieldQuestion, AlertTriangle } from 'lucide-react';

export const ExplanationPanel = ({ explanation, category, confidence }) => {
  const getIcon = () => {
    switch (category) {
      case 'Safe':
        return <ShieldCheck className="w-8 h-8 text-safe" />;
      case 'Suspicious':
        return <ShieldQuestion className="w-8 h-8 text-warning" />;
      case 'High Risk':
        return <ShieldAlert className="w-8 h-8 text-danger" />;
      default:
        return <ShieldQuestion className="w-8 h-8 text-gray-400" />;
    }
  };

  const getBackgroundClass = () => {
    switch (category) {
      case 'Safe':
        return 'bg-safe/10 border-safe/20';
      case 'Suspicious':
        return 'bg-warning/10 border-warning/20';
      case 'High Risk':
        return 'bg-danger/10 border-danger/20';
      default:
        return 'bg-dark-card border-dark-border';
    }
  };

  const getRecommendation = () => {
    switch (category) {
      case 'Safe':
        return {
          title: 'Email Appears Safe',
          text: 'This email appears to be legitimate. However, always verify the sender before sharing sensitive information.',
        };
      case 'Suspicious':
        return {
          title: 'Proceed with Caution',
          text: 'This email contains some suspicious elements. Review carefully before taking any action. Do not click links blindly.',
        };
      case 'High Risk':
        return {
          title: 'Danger - Potential Phishing',
          text: 'This email shows strong signs of being a phishing attempt. Do not click any links, download attachments, or provide personal information.',
        };
      default:
        return {
          title: 'Analysis Complete',
          text: 'Review the detected signals above.',
        };
    }
  };

  const recommendation = getRecommendation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 rounded-xl border ${getBackgroundClass()}`}
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">{getIcon()}</div>
        
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-2">
            {recommendation.title}
          </h3>
          <p className="text-gray-300 mb-4">{recommendation.text}</p>
          
          {explanation && (
            <div className="mt-4 pt-4 border-t border-dark-border">
              <h4 className="text-sm font-medium text-gray-400 mb-2">
                Analysis Summary
              </h4>
              <p className="text-gray-300">{explanation}</p>
            </div>
          )}

          <div className="mt-4 flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Confidence:</span>
              <span className="text-white font-medium">{confidence}%</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Category:</span>
              <span className={`font-medium ${
                category === 'Safe' ? 'text-safe' :
                category === 'Suspicious' ? 'text-warning' : 'text-danger'
              }`}>
                {category}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};