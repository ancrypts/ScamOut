import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react';

export const HighlightedEmail = ({ content, highlights }) => {
  if (!content) return null;

  const renderHighlightedContent = () => {
    let html = content;
    
    // Apply highlights from backend
    if (highlights?.highlights) {
      const sortedHighlights = [...highlights.highlights].sort((a, b) => b.start - a.start);
      
      for (const h of sortedHighlights) {
        const severityClass = `highlight-${h.severity}`;
        const before = html.slice(0, h.start);
        const text = html.slice(h.start, h.end);
        const after = html.slice(h.end);
        
        html = `${before}<span class="${severityClass}" title="${h.explanation}">${text}</span>${after}`;
      }
    }
    
    return html;
  };

  const getLegend = () => {
    return highlights?.legend || {
      danger: { color: '#ef4444', label: 'Dangerous', description: 'High-risk phishing indicators' },
      warning: { color: '#fbbf24', label: 'Suspicious', description: 'Potential warning signs' },
      safe: { color: '#22c55e', label: 'Safe', description: 'Legitimate content' },
    };
  };

  const legend = getLegend();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Legend */}
      <div className="flex flex-wrap gap-4 p-4 bg-dark-lighter rounded-xl">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-danger/50" />
          <span className="text-sm text-gray-300">Dangerous</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-warning/50" />
          <span className="text-sm text-gray-300">Suspicious</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-orange-500/50" />
          <span className="text-sm text-gray-300">Caution</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 bg-dark-lighter border border-dark-border rounded-xl overflow-auto max-h-96">
        <pre 
          className="whitespace-pre-wrap text-sm text-gray-300 font-mono leading-relaxed"
          dangerouslySetInnerHTML={{ __html: renderHighlightedContent() }}
        />
      </div>

      {/* Detected Signals */}
      {highlights?.highlights && highlights.highlights.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-lg font-semibold text-white">Detected Signals</h4>
          <div className="space-y-2">
            {highlights.highlights.slice(0, 10).map((h, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-start gap-3 p-3 rounded-lg ${
                  h.severity === 'high' 
                    ? 'bg-danger/10 border border-danger/20' 
                    : h.severity === 'medium'
                    ? 'bg-warning/10 border border-warning/20'
                    : 'bg-orange-500/10 border border-orange-500/20'
                }`}
              >
                {h.severity === 'high' ? (
                  <AlertCircle className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" />
                ) : h.severity === 'medium' ? (
                  <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-medium text-white">{h.type}</p>
                  <p className="text-sm text-gray-400">{h.explanation}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};