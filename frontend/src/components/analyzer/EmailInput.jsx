import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';

export const EmailInput = ({ onAnalyze, loading = false }) => {
  const [emailContent, setEmailContent] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');
    
    if (rejectedFiles.length > 0) {
      setError('Invalid file type. Please upload .txt or .eml files.');
      return;
    }

    const file = acceptedFiles[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File too large. Maximum size is 10MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setEmailContent(e.target.result);
        setUploadedFile(file);
      };
      reader.onerror = () => {
        setError('Failed to read file.');
      };
      reader.readAsText(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'message/rfc822': ['.eml'],
    },
    maxFiles: 1,
  });

  const handleSubmit = () => {
    if (!emailContent.trim()) {
      setError('Please enter email content or upload a file.');
      return;
    }
    setError('');
    onAnalyze(emailContent);
  };

  const clearInput = () => {
    setEmailContent('');
    setUploadedFile(null);
    setError('');
  };

  return (
    <div className="space-y-4">
      {/* Text Area */}
      <div className="relative">
        <textarea
          value={emailContent}
          onChange={(e) => {
            setEmailContent(e.target.value);
            setUploadedFile(null);
            setError('');
          }}
          placeholder="Paste the email content here for analysis..."
          className="w-full h-64 px-4 py-4 bg-dark-lighter border border-dark-border rounded-xl text-white placeholder-gray-500 resize-none focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all duration-200 font-mono text-sm"
          disabled={loading}
        />
        
        {emailContent && (
          <button
            onClick={clearInput}
            className="absolute top-3 right-3 p-1 text-gray-500 hover:text-white bg-dark-card rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* File Upload */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
          transition-all duration-300
          ${isDragActive 
            ? 'border-primary bg-primary/10' 
            : 'border-dark-border hover:border-primary/50 hover:bg-dark-lighter'
          }
        `}
      >
        <input {...getInputProps()} disabled={loading} />
        <motion.div
          animate={isDragActive ? { scale: 1.05 } : { scale: 1 }}
          className="flex flex-col items-center gap-2"
        >
          <Upload className={`w-8 h-8 ${isDragActive ? 'text-primary' : 'text-gray-500'}`} />
          <span className="text-gray-400">
            {isDragActive 
              ? 'Drop your file here' 
              : 'Drag & drop a file, or click to select'
            }
          </span>
          <span className="text-sm text-gray-500">
            Supported: .txt, .eml (max 10MB)
          </span>
        </motion.div>
      </div>

      {/* Uploaded File Info */}
      <AnimatePresence>
        {uploadedFile && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-3 p-3 bg-dark-card rounded-lg border border-dark-border"
          >
            <FileText className="w-5 h-5 text-primary" />
            <div className="flex-1 min-w-0">
              <p className="text-white truncate">{uploadedFile.name}</p>
              <p className="text-sm text-gray-500">
                {(uploadedFile.size / 1024).toFixed(2)} KB
              </p>
            </div>
            <button
              onClick={clearInput}
              className="p-1 text-gray-500 hover:text-danger transition-colors"
            >
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 p-3 bg-danger/10 border border-danger/20 rounded-lg text-danger"
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analyze Button */}
      <Button
        onClick={handleSubmit}
        loading={loading}
        disabled={!emailContent.trim() || loading}
        className="w-full"
        size="lg"
      >
        {loading ? 'Analyzing...' : 'Analyze Email'}
      </Button>
    </div>
  );
};