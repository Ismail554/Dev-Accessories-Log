import React, { useState } from 'react';
import { UserRole, User } from '../types';
import { ADMIN_CREDENTIALS } from '../constants';
import { saveUserToRegistry } from '../services/storageService';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<'developer' | 'admin'>('developer');

  // Dev State
  const [devName, setDevName] = useState('');
  const [devId, setDevId] = useState('');
  const [devEmail, setDevEmail] = useState('');

  // Admin State
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');

  const handleDevSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user: User = {
      id: devId || crypto.randomUUID(),
      name: devName,
      employeeId: devId,
      email: devEmail,
      role: UserRole.DEVELOPER
    };
    saveUserToRegistry(user);
    onLogin(user);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser === ADMIN_CREDENTIALS.username && adminPass === ADMIN_CREDENTIALS.password) {
      const user: User = {
        id: 'admin-01',
        name: 'Administrator',
        role: UserRole.ADMIN
      };
      onLogin(user);
    } else {
      setAdminError('Invalid username or password');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100">

        {/* Header */}
        <div className="bg-indigo-600 p-8 text-center">
          <h1 className="text-2xl font-bold text-white mb-2">Daily Accessories Log</h1>
          <p className="text-indigo-100 opacity-90">Daily Equipment Tracker</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('developer')}
            className={`flex-1 py-4 text-sm font-semibold transition-colors ${activeTab === 'developer' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Developer Login
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex-1 py-4 text-sm font-semibold transition-colors ${activeTab === 'admin' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Admin Login
          </button>
        </div>

        {/* Forms */}
        <div className="p-8">
          {activeTab === 'developer' ? (
            <form onSubmit={handleDevSubmit} className="space-y-4">
              <div className="text-center mb-6">
                <p className="text-sm text-slate-500">Enter your details to log daily usage.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={devName}
                  onChange={(e) => setDevName(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Employee ID</label>
                <input
                  type="text"
                  required
                  value={devId}
                  onChange={(e) => setDevId(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="EMP-123"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={devEmail}
                  onChange={(e) => setDevEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="john@company.com"
                />
              </div>

              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-all mt-4">
                Access Dashboard
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="text-center mb-6">
                <p className="text-sm text-slate-500">Secure area for management.</p>
              </div>

              {adminError && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">
                  {adminError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={adminUser}
                  onChange={(e) => setAdminUser(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>

              <button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-lg transition-all mt-4">
                Login as Admin
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
