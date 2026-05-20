import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Bell, Palette, Trash2, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';

export const Profile = () => {
  const { user, checkAuth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  
  const [profile, setProfile] = useState({
    username: user?.username || '',
    email: user?.email || '',
    risk_sensitivity: user?.risk_sensitivity || 'medium',
    theme: user?.theme || 'dark',
  });

  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
  });

  const handleProfileUpdate = async () => {
    try {
      setLoading(true);
      await userAPI.updateProfile({
        username: profile.username,
        risk_sensitivity: profile.risk_sensitivity,
        theme: profile.theme,
      });
      await checkAuth();
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await userAPI.changePassword(passwords);
      setPasswords({ current_password: '', new_password: '' });
      toast.success('Password changed');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Password change failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await userAPI.deleteAccount();
      toast.success('Account deleted');
      window.location.href = '/';
    } catch (error) {
      toast.error('Failed to delete account');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 mt-1">Manage your account preferences</p>
      </div>

      {/* Profile Info */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <User className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-white">Profile Information</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Username"
            value={profile.username}
            onChange={(e) => setProfile({ ...profile, username: e.target.value })}
          />
          <Input
            label="Email"
            value={profile.email}
            disabled
            className="opacity-60"
          />
        </div>

        <div className="mt-6">
          <Button onClick={handleProfileUpdate} loading={loading} icon={<Save size={16} />}>
            Save Changes
          </Button>
        </div>
      </Card>

      {/* Password */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <Lock className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-white">Change Password</h2>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input
            type="password"
            label="Current Password"
            value={passwords.current_password}
            onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
          />
          <Input
            type="password"
            label="New Password"
            value={passwords.new_password}
            onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
          />
          <Button type="submit" loading={loading}>
            Update Password
          </Button>
        </form>
      </Card>

      {/* Preferences */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-white">Preferences</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Risk Sensitivity
            </label>
            <select
              value={profile.risk_sensitivity}
              onChange={(e) => setProfile({ ...profile, risk_sensitivity: e.target.value })}
              className="w-full px-4 py-3 bg-dark-lighter border border-dark-border rounded-xl text-white focus:outline-none focus:border-primary/50"
            >
              <option value="low">Low - Only flag high-risk emails</option>
              <option value="medium">Medium - Balanced detection</option>
              <option value="high">High - Flag all potential threats</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="border-danger/30">
        <div className="flex items-center gap-3 mb-6">
          <Trash2 className="w-5 h-5 text-danger" />
          <h2 className="text-lg font-semibold text-white">Danger Zone</h2>
        </div>

        <p className="text-gray-400 mb-4">
          Once you delete your account, there is no going back. Please be certain.
        </p>

        <Button variant="danger" onClick={() => setDeleteModal(true)}>
          Delete Account
        </Button>
      </Card>

      {/* Delete Modal */}
      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Account">
        <p className="text-gray-300 mb-6">
          Are you sure you want to delete your account? All your data will be permanently removed.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteAccount}>
            Delete My Account
          </Button>
        </div>
      </Modal>
    </div>
  );
};