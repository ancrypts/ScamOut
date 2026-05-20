import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, ShieldAlert, ShieldCheck, ExternalLink } from 'lucide-react';

export const RecentScans = ({ scans }) => {
  if (!scans || scans.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No recent scans. Analyze your first email!
      </div>
    );
  }

  const getIcon = (category) => {
    switch (category) {
      case 'Safe':
        return <ShieldCheck className="w-5 h-5 text-safe" />;
      case 'Suspicious':
        return <Shield className="w-5 h-5 text-warning" />;
      case 'High Risk':
        return <ShieldAlert className="w-5 h-5 text-danger" />;
      default:
        return <Shield className="w-5 h-5 text-gray-400" />;
    }
  };

  const getCategoryClass = (category) => {
    switch (category) {
      case 'Safe':
        return 'text-safe bg-safe/10';
      case 'Suspicious':
        return 'text-warning bg-warning/10';
      case 'High Risk':
        return 'text-danger bg-danger/10';
      default:
        return 'text-gray-400 bg-gray-400/10';
    }
  };

  return (
    <div className="space-y-3">
      {scans.map((scan, index) => (
        <motion.div
          key={scan.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
          className="flex items-center justify-between p-4 bg-dark-lighter rounded-xl border border-dark-border hover:border-primary/30 transition-all duration-300"
        >
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg ${getCategoryClass(scan.risk_category)}`}>
              {getIcon(scan.risk_category)}
            </div>
            
            <div className="min-w-0">
              <p className="text-white truncate max-w-xs">
                {scan.email_preview || 'Email analysis'}
              </p>
              <p className="text-sm text-gray-500">
                {new Date(scan.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-lg font-bold text-white">{Math.round(scan.risk_score)}</p>
              <p className="text-xs text-gray-500">Risk Score</p>
            </div>
            
            <Link
              to={`/history/${scan.id}`}
              className="p-2 text-gray-400 hover:text-primary transition-colors"
            >
              <ExternalLink size={18} />
            </Link>
          </div>
        </motion.div>
      ))}
    </div>
  );
};