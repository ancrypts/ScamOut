import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { History as HistoryIcon, Search, Filter, Trash2, Eye, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import { scanAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';

export const History = () => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedScan, setSelectedScan] = useState(null);
  const [deleteModal, setDeleteModal] = useState(false);
  const [scanToDelete, setScanToDelete] = useState(null);

  useEffect(() => {
    loadHistory();
  }, [page, filter]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const params = { page, per_page: 10 };
      if (filter) params.risk_filter = filter;
      if (search) params.search = search;

      const response = await scanAPI.getHistory(params);
      setScans(response.data.scans);
      setTotalPages(response.data.pages);
    } catch (error) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadHistory();
  };

  const handleDelete = async () => {
    if (!scanToDelete) return;
    try {
      await scanAPI.deleteScan(scanToDelete.id);
      setScans(scans.filter(s => s.id !== scanToDelete.id));
      toast.success('Scan deleted');
    } catch (error) {
      toast.error('Failed to delete scan');
    } finally {
      setDeleteModal(false);
      setScanToDelete(null);
    }
  };

  const getIcon = (category) => {
    switch (category) {
      case 'Safe': return <ShieldCheck className="w-5 h-5 text-safe" />;
      case 'Suspicious': return <Shield className="w-5 h-5 text-warning" />;
      case 'High Risk': return <ShieldAlert className="w-5 h-5 text-danger" />;
      default: return <Shield className="w-5 h-5 text-gray-400" />;
    }
  };

  const getBadgeClass = (category) => {
    switch (category) {
      case 'Safe': return 'bg-safe/10 text-safe border-safe/20';
      case 'Suspicious': return 'bg-warning/10 text-warning border-warning/20';
      case 'High Risk': return 'bg-danger/10 text-danger border-danger/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Scan History</h1>
          <p className="text-gray-400 mt-1">View your previous email analyses</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1">
            <Input
              placeholder="Search emails..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<Search size={18} />}
            />
          </form>
          <div className="flex gap-2">
            <select
              value={filter}
              onChange={(e) => { setFilter(e.target.value); setPage(1); }}
              className="px-4 py-3 bg-dark-lighter border border-dark-border rounded-xl text-white focus:outline-none focus:border-primary/50"
            >
              <option value="">All Categories</option>
              <option value="Safe">Safe</option>
              <option value="Suspicious">Suspicious</option>
              <option value="High Risk">High Risk</option>
            </select>
            <Button onClick={loadHistory}>Apply</Button>
          </div>
        </div>
      </Card>

      {/* Scans List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="spinner w-8 h-8 border-2 border-dark-border border-t-primary rounded-full animate-spin" />
        </div>
      ) : scans.length === 0 ? (
        <Card className="text-center py-12">
          <HistoryIcon className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No Scans Found</h3>
          <p className="text-gray-400 mb-4">You haven't analyzed any emails yet.</p>
          <Link to="/analyzer">
            <Button>Analyze Your First Email</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {scans.map((scan, index) => (
            <motion.div
              key={scan.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              <Card hover className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${getBadgeClass(scan.risk_category)}`}>
                    {getIcon(scan.risk_category)}
                  </div>
                  <div>
                    <p className="text-white font-medium max-w-md truncate">
                      {scan.email_preview}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(scan.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-2xl font-bold text-white">{Math.round(scan.risk_score)}</p>
                    <p className="text-xs text-gray-500">Risk Score</p>
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getBadgeClass(scan.risk_category)}`}>
                    {scan.risk_category}
                  </span>
                  <div className="flex gap-1">
                    <Link to={`/history/${scan.id}`}>
                      <Button variant="ghost" size="sm">
                        <Eye size={16} />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setScanToDelete(scan); setDeleteModal(true); }}
                      className="text-danger hover:bg-danger/10"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
          >
            Previous
          </Button>
          <span className="px-4 py-2 text-gray-400">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete Scan"
      >
        <p className="text-gray-300 mb-6">
          Are you sure you want to delete this scan? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};