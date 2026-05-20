import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, AlertTriangle, ArrowRight, Lock, Zap, BarChart3, Globe 
} from 'lucide-react';
import { Button } from '../components/common/Button';

export const Landing = () => {
  const features = [
    {
      icon: Shield,
      title: 'AI-Powered Detection',
      description: 'Advanced machine learning algorithms analyze email patterns to identify phishing attempts with high accuracy.',
    },
    {
      icon: Zap,
      title: 'Instant Analysis',
      description: 'Get real-time risk assessment of any email in seconds. No waiting, no delays.',
    },
    {
      icon: Lock,
      title: 'Secure & Private',
      description: 'Your emails are analyzed locally. We never store or share your sensitive information.',
    },
    {
      icon: BarChart3,
      title: 'Detailed Reports',
      description: 'Understand why an email was flagged with comprehensive explanations and highlighted threats.',
    },
    // In Landing.jsx features array
    {
      icon: Globe, // Changed from Globe
      title: 'Link Analysis',
      description: 'Automatically detect suspicious URLs, shortened links, and domain impersonation attempts.',
    },
    {
      icon: AlertTriangle,
      title: 'Real-time Alerts',
      description: 'Get notified about potential threats and learn how to protect yourself from scams.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Paste or Upload',
      description: 'Copy the suspicious email content or upload a .txt/.eml file directly to our platform.',
    },
    {
      step: '02',
      title: 'AI Analysis',
      description: 'Our advanced AI engine analyzes the email for phishing patterns, suspicious links, and scam indicators.',
    },
    {
      step: '03',
      title: 'Get Results',
      description: 'Receive a detailed risk score, highlighted threats, and actionable recommendations.',
    },
  ];

  return (
    <div className="min-h-screen bg-dark">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-slow" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="text-center">
            
            {/* Large Animated Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="flex justify-center mb-8"
            >
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="relative cursor-pointer group"
              >
                <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 scale-150" />
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="relative"
                >
                  <img 
                    src="/ScamOut-Logo.png" 
                    alt="ScamOut Logo" 
                    className="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-2xl transition-transform duration-300"
                  />
                </motion.div>
              </motion.div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl md:text-7xl font-bold text-white mb-6"
            >
              Protect Yourself from
              <br />
              <span className="text-gradient">Phishing Attacks</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-xl text-gray-400 max-w-2xl mx-auto mb-10"
            >
              ScamOut uses advanced AI to detect email scams, phishing attempts, and malicious content. 
              Stay safe from cyber threats with intelligent email analysis.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/register">
                <Button size="xl" icon={<ArrowRight size={20} />} iconPosition="right">
                  Start Free Analysis
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="xl">
                  Sign In
                </Button>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto"
            >
              <div>
                <p className="text-4xl font-bold text-white">98%</p>
                <p className="text-gray-500">Detection Rate</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-white">50K+</p>
                <p className="text-gray-500">Emails Scanned</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-white">24/7</p>
                <p className="text-gray-500">Protection</p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <div className="w-6 h-10 border-2 border-gray-600 rounded-full flex justify-center">
            <div className="w-1.5 h-3 bg-primary rounded-full mt-2 animate-bounce" />
          </div>
        </motion.div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-dark-lighter">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Analyzing emails for threats has never been easier. Follow these simple steps.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative p-8 bg-dark-card border border-dark-border rounded-2xl hover:border-primary/30 transition-all duration-300"
              >
                <div className="text-6xl font-bold text-primary/20 absolute top-4 right-6">
                  {item.step}
                </div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                    <span className="text-primary font-bold">{index + 1}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-400">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Powerful Security Features
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Everything you need to stay protected from email-based threats.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="group p-6 bg-dark-card/50 border border-dark-border rounded-xl hover:bg-dark-card hover:border-primary/30 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-primary/10" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Secure Your Inbox?
            </h2>
            <p className="text-xl text-gray-400 mb-8">
              Join thousands of users who trust ScamOut to protect them from phishing attacks.
            </p>
            <Link to="/register">
              <Button size="xl" icon={<ArrowRight size={20} />} iconPosition="right">
                Get Started for Free
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
      
      {/* Footer Section Removed - Now handled by Layout in App.jsx */}
    </div>
  );
};