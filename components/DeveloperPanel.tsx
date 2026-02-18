import React, { useState, useEffect } from 'react';
import { User, LogEntry } from '../types';
import { ACCESSORY_INVENTORY } from '../constants';
import { saveLog, getLogs } from '../services/storageService';
import { DeviceIcon, CableIcon, PeripheralIcon } from './Icons';

interface DeveloperPanelProps {
  user: User;
}

const DeveloperPanel: React.FC<DeveloperPanelProps> = ({ user }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>([]);
  const [remarks, setRemarks] = useState('');
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    // Load recent history for this user
    const allLogs = getLogs();
    const userLogs = allLogs
      .filter(log => log.userId === user.id)
      .sort((a, b) => b.timestamp - a.timestamp);
    setHistory(userLogs);
  }, [user.id, successMsg]);

  const toggleAccessory = (id: string) => {
    setSelectedAccessories(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedAccessories.length === 0) {
      alert("Please select at least one accessory.");
      return;
    }

    const newLog: LogEntry = {
      id: crypto.randomUUID(),
      date,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      accessories: selectedAccessories,
      remarks,
      timestamp: Date.now()
    };

    saveLog(newLog);
    setSuccessMsg('Log submitted successfully!');
    
    // Reset form
    setSelectedAccessories([]);
    setRemarks('');
    
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const getIcon = (category: string) => {
    switch (category) {
      case 'Device': return <DeviceIcon className="w-5 h-5" />;
      case 'Cable': return <CableIcon className="w-5 h-5" />;
      default: return <PeripheralIcon className="w-5 h-5" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Submission Form */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Daily Usage Log</h2>
          {successMsg && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm border border-green-200">
              {successMsg}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">Select Accessories Used</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ACCESSORY_INVENTORY.map((item) => {
                  const isSelected = selectedAccessories.includes(item.id);
                  return (
                    <div 
                      key={item.id}
                      onClick={() => toggleAccessory(item.id)}
                      className={`
                        cursor-pointer flex items-center p-4 rounded-lg border transition-all duration-200
                        ${isSelected ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}
                      `}
                    >
                      <div className={`mr-3 p-2 rounded-full ${isSelected ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                        {getIcon(item.category)}
                      </div>
                      <div>
                        <p className={`font-semibold ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>{item.name}</p>
                        <p className="text-xs text-slate-500">{item.totalQuantity} units available</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Remarks (Optional)</label>
              <textarea 
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Any issues with the equipment? Extra items?"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors h-24 resize-none"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-sm"
            >
              Submit Log
            </button>
          </form>
        </div>
      </div>

      {/* History Sidebar */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Your Recent Logs</h3>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {history.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-8">No logs submitted yet.</p>
            ) : (
              history.map(log => (
                <div key={log.id} className="p-4 rounded-lg bg-slate-50 border border-slate-100 text-sm">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-medium text-slate-900">{log.date}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {log.accessories.map(accId => {
                      const acc = ACCESSORY_INVENTORY.find(i => i.id === accId);
                      return acc ? (
                        <span key={accId} className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-600">
                          {acc.name}
                        </span>
                      ) : null;
                    })}
                  </div>
                  {log.remarks && (
                    <p className="text-slate-500 italic">"{log.remarks}"</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeveloperPanel;
