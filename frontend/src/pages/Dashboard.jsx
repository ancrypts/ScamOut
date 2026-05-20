import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, Mail, AlertTriangle, CheckCircle, 
  Activity, TrendingUp, ArrowRight 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { scanAPI, adminAPI } from '../services/api';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { StatCard } from '../components/dashboard/StatCard';
import { TrendChart, CategoryPieChart } from '../components/dashboard/RiskChart';
import { RecentScans } from '../components/dashboard/RecentScans';

export const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentScans, setRecentScans] = useState([]);
  const [trends, setTrends] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load in parallel
      const [historyRes, statsRes, trendsRes] = await Promise.all([
        scanAPI.getHistory({ per_page: 5 }),
        user?.is_admin ? adminAPI.getStats() : Promise.resolve(null),
        user?.is_admin ? adminAPI.getTrends(7) : Promise.resolve(null),
      ]);

      setRecentScans(historyRes.data.scans);
      
      if (statsRes) {
        setStats(statsRes.data);
      } else {
        // Calculate personal stats for non-admin users
        const scans = historyRes.data.scans;
        setStats({
          total_scans: historyRes.data.total,
          safe_scans: scans.filter(s => s.risk_category === 'Safe').length,
          suspicious_scans: scans.filter(s => s.risk_category === 'Suspicious').length,
          high_risk_scans: scans.filter(s => s.risk_category === 'High Risk').length,
        });
      }

      if (trendsRes) {
        setTrends(trendsRes.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner w-8 h-8 border-2 border-dark-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Welcome back, {user?.username}
          </h1>
          <p className="text-gray-400 mt-1">
            Here's your email security overview
          </p>
        </div>
        <Link to="/analyzer">
          <Button icon={<ArrowRight size={18} />} iconPosition="right">
            Analyze New Email
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Scans"
          value={stats?.total_scans || 0}
          icon={Activity}
          color="primary"
        />
        <StatCard
          title="Safe Emails"
          value={stats?.safe_scans || 0}
          icon={CheckCircle}
          color="safe"
          trend="up"
          trendValue={12}
        />
        <StatCard
          title="Suspicious"
          value={stats?.suspicious_scans || 0}
          icon={AlertTriangle}
          color="warning"
        />
        <StatCard
          title="High Risk"
          value={stats?.high_risk_scans || 0}
          icon={Shield}
          color="danger"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <Card className="lg:col-span-2" padding={false}>
          <div className="p-6 border-b border-dark-border">
            <h3 className="text-lg font-semibold text-white">Scan Trends</h3>
            <p className="text-sm text-gray-400">Email analysis over the last 7 days</p>
          </div>
          <div className="p-6">
            <TrendChart data={trends} />
          </div>
        </Card>

        {/* Pie Chart */}
        <Card padding={false}>
          <div className="p-6 border-b border-dark-border">
            <h3 className="text-lg font-semibold text-white">Risk Distribution</h3>
            <p className="text-sm text-gray-400">Breakdown by category</p>
          </div>
          <div className="p-6">
            <CategoryPieChart
              data={
                stats
                  ? [
                      { name: 'Safe', value: stats.safe_scans },
                      { name: 'Suspicious', value: stats.suspicious_scans },
                      { name: 'High Risk', value: stats.high_risk_scans },
                    ]
                  : null
              }
            />
          </div>
        </Card>
      </div>

      {/* Recent Scans */}
      <Card padding={false}>
        <div className="p-6 border-b border-dark-border flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Recent Scans</h3>
            <p className="text-sm text-gray-400">Your latest email analyses</p>
          </div>
          <Link to="/history">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </div>
        <div className="p-6">
          <RecentScans scans={recentScans} />
        </div>
      </Card>
    </div>
  );
};