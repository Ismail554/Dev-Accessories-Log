import React, { useState, useMemo, useEffect } from 'react';
import { LogEntry, User, UserRole } from '../types';
import { ACCESSORY_INVENTORY } from '../constants';
import { getLogs, deleteLog, updateLog, getUsers, deleteUser, saveLog } from '../services/storageService';
import { generateUsageReport } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SparklesIcon, DeviceIcon, CableIcon, PeripheralIcon } from './Icons';

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'logs' | 'users' | 'manual'>('logs');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Refresh Data
  const loadData = () => {
    setLogs(getLogs());
    setUsers(getUsers());
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  // --- LOGS & DASHBOARD STATE ---
  const [filterDate, setFilterDate] = useState('');
  const [filterDev, setFilterDev] = useState('');
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editRemarkText, setEditRemarkText] = useState('');

  // --- MANUAL ENTRY STATE ---
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualUserId, setManualUserId] = useState('');
  const [manualAccessories, setManualAccessories] = useState<string[]>([]);
  const [manualRemark, setManualRemark] = useState('');
  const [manualMsg, setManualMsg] = useState('');

  // --- LOGIC: LOGS ---
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchDate = filterDate ? log.date === filterDate : true;
      const matchDev = filterDev ? log.userName.toLowerCase().includes(filterDev.toLowerCase()) : true;
      return matchDate && matchDev;
    });
  }, [logs, filterDate, filterDev]);

  const chartData = useMemo(() => {
    const data: Record<string, number> = {};
    ACCESSORY_INVENTORY.forEach(item => {
      data[item.name] = 0;
    });
    filteredLogs.forEach(log => {
      log.accessories.forEach(accId => {
        const acc = ACCESSORY_INVENTORY.find(i => i.id === accId);
        if (acc) {
          data[acc.name] = (data[acc.name] || 0) + 1;
        }
      });
    });
    return Object.keys(data).map(key => ({ name: key, count: data[key] }));
  }, [filteredLogs]);

  const handleDeleteLog = (id: string) => {
    if (confirm('Are you sure you want to delete this log?')) {
      deleteLog(id);
      loadData();
    }
  };

  const startEditRemark = (log: LogEntry) => {
    setEditingLogId(log.id);
    setEditRemarkText(log.remarks || '');
  };

  const saveRemark = (log: LogEntry) => {
    updateLog({ ...log, remarks: editRemarkText });
    setEditingLogId(null);
    loadData();
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'User', 'Role', 'Accessories', 'Remarks'];
    const rows = filteredLogs.map(log => {
      const accNames = log.accessories.map(id => ACCESSORY_INVENTORY.find(a => a.id === id)?.name || id).join('; ');
      return [log.date, log.userName, log.userRole, accNames, `"${log.remarks}"`].join(',');
    });
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "devgear_logs.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerateReport = async () => {
    setLoadingAi(true);
    setAiReport(null);
    try {
      const report = await generateUsageReport(filteredLogs);
      setAiReport(report);
    } catch (e) {
      setAiReport("Error generating report.");
    } finally {
      setLoadingAi(false);
    }
  };

  // --- LOGIC: USERS ---
  const handleDeleteUser = (id: string) => {
    if (confirm('Are you sure you want to remove this user? They will not be selectable for manual logs anymore.')) {
      deleteUser(id);
      loadData();
    }
  };

  // --- LOGIC: MANUAL ENTRY ---
  const toggleManualAccessory = (id: string) => {
    setManualAccessories(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const getIcon = (category: string) => {
    switch (category) {
      case 'Device': return <DeviceIcon className="w-4 h-4" />;
      case 'Cable': return <CableIcon className="w-4 h-4" />;
      default: return <PeripheralIcon className="w-4 h-4" />;
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUserId || manualAccessories.length === 0) {
      alert("Please select a user and at least one accessory.");
      return;
    }
    const selectedUser = users.find(u => u.id === manualUserId);
    if (!selectedUser) return;

    const newLog: LogEntry = {
      id: crypto.randomUUID(),
      date: manualDate,
      userId: selectedUser.id,
      userName: selectedUser.name,
      userRole: selectedUser.role,
      accessories: manualAccessories,
      remarks: manualRemark,
      timestamp: Date.now()
    };

    saveLog(newLog);
    setManualMsg('Log added successfully!');
    setManualAccessories([]);
    setManualRemark('');
    setTimeout(() => setManualMsg(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="flex space-x-1 border-b border-slate-200">
        <button onClick={() => setActiveTab('logs')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'logs' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Dashboard & Logs</button>
        <button onClick={() => setActiveTab('users')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'users' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>User Management</button>
        <button onClick={() => setActiveTab('manual')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'manual' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Manual Entry</button>
      </div>

      {/* --- TAB: LOGS --- */}
      {activeTab === 'logs' && (
        <div className="space-y-8 animate-fade-in">
          {/* Charts & AI */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 md:col-span-2">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Usage Overview</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                    <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 md:col-span-2 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <SparklesIcon className="text-purple-500" />
                <h3 className="text-lg font-bold text-slate-800">AI Insights</h3>
              </div>
              <p className="text-sm text-slate-600 mb-4 flex-1">Analyze trends for the currently filtered data.</p>
              <button onClick={handleGenerateReport} disabled={loadingAi} className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 text-sm font-medium mb-3">
                {loadingAi ? 'Analyzing...' : 'Generate AI Report'}
              </button>
              {aiReport && (
                <div className="mt-2 p-3 bg-purple-50 rounded text-xs text-slate-700 max-h-40 overflow-y-auto whitespace-pre-wrap">
                  {aiReport}
                </div>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-end gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Logs</h3>
                <p className="text-xs text-slate-500">{filteredLogs.length} entries found</p>
              </div>
              <div className="flex gap-2 items-center flex-wrap">
                <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="px-2 py-1 text-sm border rounded" />
                <input type="text" placeholder="Dev Name..." value={filterDev} onChange={e => setFilterDev(e.target.value)} className="px-2 py-1 text-sm border rounded" />
                <button onClick={handleExportCSV} className="px-3 py-1 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300">Export CSV</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-600">
                <thead className="bg-slate-50 text-slate-700 uppercase font-medium">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Accessories</th>
                    <th className="px-4 py-3">Remarks</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 whitespace-nowrap">{log.date}</td>
                      <td className="px-4 py-3">{log.userName}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {log.accessories.map(id => {
                            const acc = ACCESSORY_INVENTORY.find(a => a.id === id);
                            return acc ? <span key={id} className="text-[10px] px-1.5 py-0.5 bg-indigo-50 text-indigo-700 rounded border border-indigo-100">{acc.name}</span> : null;
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {editingLogId === log.id ? (
                          <div className="flex gap-2">
                            <input value={editRemarkText} onChange={e => setEditRemarkText(e.target.value)} className="border rounded px-2 py-1 text-xs w-full" autoFocus />
                            <button onClick={() => saveRemark(log)} className="text-green-600 text-xs font-bold">Save</button>
                          </div>
                        ) : (
                          <span className="text-slate-500 truncate block max-w-xs">{log.remarks || '-'}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button onClick={() => startEditRemark(log)} className="text-blue-600 hover:text-blue-800 text-xs mr-3 font-medium">Remark</button>
                        <button onClick={() => handleDeleteLog(log.id)} className="text-red-600 hover:text-red-800 text-xs font-medium">Delete</button>
                      </td>
                    </tr>
                  ))}
                  {filteredLogs.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No logs found.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB: USERS --- */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-800">Registered Users</h3>
            <p className="text-sm text-slate-500">Manage developers who have accessed the system.</p>
          </div>
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-medium">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{u.name}</td>
                  <td className="px-6 py-4">{u.employeeId || u.id}</td>
                  <td className="px-6 py-4">{u.email || '-'}</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 rounded bg-slate-100 text-slate-600 text-xs font-bold">{u.role}</span></td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleDeleteUser(u.id)} className="text-red-600 hover:text-red-800 font-medium text-xs">Remove User</button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">No registered users yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* --- TAB: MANUAL ENTRY --- */}
      {activeTab === 'manual' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-fade-in max-w-2xl mx-auto">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Manual Log Entry</h3>
          <p className="text-sm text-slate-500 mb-6">Submit a log on behalf of a developer.</p>

          {manualMsg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded border border-green-200 text-sm">{manualMsg}</div>}

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Developer</label>
              <select value={manualUserId} onChange={e => setManualUserId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none">
                <option value="">-- Select a User --</option>
                {users.filter(u => u.role !== UserRole.ADMIN).map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.employeeId})</option>
                ))}
              </select>
              {users.length === 0 && <p className="text-xs text-red-500 mt-1">No users found. Developers must login once to appear here.</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label>
              <input type="date" value={manualDate} onChange={e => setManualDate(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none" />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Accessories</label>
              <div className="grid grid-cols-2 gap-2">
                {ACCESSORY_INVENTORY.map(item => (
                  <div key={item.id} onClick={() => toggleManualAccessory(item.id)}
                    className={`cursor-pointer border rounded p-2 flex items-center gap-2 text-sm transition-colors ${manualAccessories.includes(item.id) ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'hover:bg-slate-50'}`}>
                    {getIcon(item.category)}
                    <span className="truncate">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Remarks</label>
              <textarea value={manualRemark} onChange={e => setManualRemark(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm h-20 resize-none outline-none" placeholder="Optional remarks..." />
            </div>

            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg transition-colors">Submit Log</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
