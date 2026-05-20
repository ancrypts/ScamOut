import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, Shield, Activity, AlertTriangle, 
  Globe, Ban, Trash2, TrendingUp 
} from 'lucide-react';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { StatCard } from '../components/dashboard/StatCard';
import { TrendChart, CategoryPieChart } from '../components/dashboard/RiskChart';

export const Admin = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [domains, setDomains] = useState([]);
  const [trends, setTrends] = useState(null);
  const [newDomain, setNewDomain] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, domainsRes, trendsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers({ per_page: 20 }),
        adminAPI.getBlockedDomains(),
        adminAPI.getTrends(7),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users);
      setDomains(domainsRes.data);
      setTrends(trendsRes.data);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      await adminAPI.toggleUser(userId);
      setUsers(users.map(u => 
        u.id === userId ? { ...u, is_active: !u.is_active } : u
      ));
      toast.success('User status updated');
    } catch (error) {
      toast.error('Failed to update user');
    }
  };

  const handleBlockDomain = async (e) => {
    e.preventDefault();
    if (!newDomain) return;
    try {
      await adminAPI.blockDomain({ domain: newDomain });
      setNewDomain('');
      loadData();
      toast.success('Domain blocked');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to block domain');
    }
  };

  const handleUnblockDomain = async (domainId) => {
    try {
      await adminAPI.unblockDomain(domainId);
      setDomains(domains.filter(d => d.id !== domainId));
      toast.success('Domain unblocked');
    } catch (error) {
      toast.error('Failed to unblock domain');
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
        <p className="text-gray-400 mt-1">System administration and analytics</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Users" value={stats?.total_users || 0} icon={Users} color="primary" />
        <StatCard title="Total Scans" value={stats?.total_scans || 0} icon={Activity} color="primary" />
        <StatCard title="Safe" value={stats?.safe_scans || 0} icon={Shield} color="safe" />
        <StatCard title="Suspicious" value={stats?.suspicious_scans || 0} icon={AlertTriangle} color="warning" />
        <StatCard title="High Risk" value={stats?.high_risk_scans || 0} icon={Ban} color="danger" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding={false}>
          <div className="p-6 border-b border-dark-border">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Phishing Trends
            </h3>
          </div>
          <div className="p-6">
            <TrendChart data={trends} />
          </div>
        </Card>

        <Card padding={false}>
          <div className="p-6 border-b border-dark-border">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Risk Distribution
            </h3>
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

      {/* Users Table */}
      <Card padding={false}>
        <div className="p-6 border-b border-dark-border">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            User Management
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Scans</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {users.map((user) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-dark-lighter"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <p className="text-white font-medium">{user.username}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      user.is_active 
                        ? 'bg-safe/10 text-safe' 
                        : 'bg-danger/10 text-danger'
                    }`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      user.is_admin 
                        ? 'bg-primary/10 text-primary' 
                        : 'bg-gray-500/10 text-gray-400'
                    }`}>
                      {user.is_admin ? 'Admin' : 'User'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                    {user.scan_count}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Button
                      variant={user.is_active ? 'ghost' : 'primary'}
                      size="sm"
                      onClick={() => handleToggleUser(user.id)}
                    >
                      {user.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Blocked Domains */}
      <Card padding={false}>
        <div className="p-6 border-b border-dark-border">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            Blocked Domains
          </h3>
        </div>
        <div className="p-6">
          <form onSubmit={handleBlockDomain} className="flex gap-3 mb-6">
            <Input
              placeholder="Enter domain to block (e.g., example.com)"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              className="flex-1"
            />
            <Button type="submit">Block Domain</Button>
          </form>

          {domains.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No blocked domains</p>
          ) : (
            <div className="space-y-2">
              {domains.map((domain) => (
                <div
                  key={domain.id}
                  className="flex items-center justify-between p-3 bg-dark-lighter rounded-lg"
                >
                  <div>
                    <p className="text-white">{domain.domain}</p>
                    <p className="text-sm text-gray-500">{domain.reason || 'No reason provided'}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleUnblockDomain(domain.id)}
                    className="text-danger hover:bg-danger/10"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};