import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { scanAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Card } from '../components/common/Card';
import { EmailInput } from '../components/analyzer/EmailInput';
import { RiskMeter } from '../components/analyzer/RiskMeter';
import { HighlightedEmail } from '../components/analyzer/HighlightedEmail';
import { ExplanationPanel } from '../components/analyzer/ExplanationPanel';

export const Analyzer = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleAnalyze = async (content) => {
    setLoading(true);
    try {
      const response = await scanAPI.analyze(content);
      setResult(response.data);
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Email Analyzer</h1>
        <p className="text-gray-400 mt-1">
          Paste or upload an email to detect phishing and scam attempts
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div>
          <Card>
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Input Email
            </h2>
            <EmailInput onAnalyze={handleAnalyze} loading={loading} />
          </Card>
        </div>

        {/* Results Section */}
        <div>
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Risk Meter */}
                <Card className="flex flex-col items-center py-8">
                  <RiskMeter
                    score={result.risk_score}
                    category={result.risk_category}
                  />
                  <div className="mt-6 text-center">
                    <p className="text-sm text-gray-400">Confidence</p>
                    <p className="text-2xl font-bold text-white">
                      {result.confidence_score}%
                    </p>
                  </div>
                </Card>

                {/* Explanation */}
                <ExplanationPanel
                  explanation={result.explanation}
                  category={result.risk_category}
                  confidence={result.confidence_score}
                />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-20 h-20 bg-dark-lighter rounded-full flex items-center justify-center mb-4">
                    <Info className="w-10 h-10 text-gray-500" />
                  </div>
                  <h3 className="text-lg font-medium text-white mb-2">
                    No Analysis Yet
                  </h3>
                  <p className="text-gray-400 max-w-sm">
                    Paste an email or upload a file to see the analysis results here
                  </p>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Highlighted Content */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <h2 className="text-lg font-semibold text-white mb-4">
              Analyzed Content
            </h2>
            <HighlightedEmail
              content={result.highlighted_content?.original || ''}
              highlights={result.highlighted_content}
            />
          </Card>
        </motion.div>
      )}
    </div>
  );
};