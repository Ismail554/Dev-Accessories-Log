import React, { useState, useMemo } from 'react';
import { LogEntry, AccessoryItem } from '../types';
import { ACCESSORY_INVENTORY } from '../constants';
import { getLogs } from '../services/storageService';
import { generateUsageReport } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SparklesIcon } from './Icons';

const AdminPanel: React.FC = () => {
  const [logs] = useState<LogEntry[]>(getLogs());
  const [filterDate, setFilterDate] = useState('');
  const [filterDev, setFilterDev] = useState('');
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Filter Logic
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchDate = filterDate ? log.date === filterDate : true;
      const matchDev = filterDev ? log.userName.toLowerCase().includes(filterDev.toLowerCase()) : true;
      return matchDate && matchDev;
    });
  }, [logs, filterDate, filterDev]);

  // Chart Data Preparation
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

    return Object.keys(data).map(key => ({
      name: key,
      count: data[key]
    }));
  }, [filteredLogs]);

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

  return (
    <div className="space-y-8">
      {/* Header & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <p className="text-sm text-slate-500 font-medium uppercase">Total Logs</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{logs.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <p className="text-sm text-slate-500 font-medium uppercase">Logs (Filtered)</p>
          <p className="text-3xl font-bold text-indigo-600 mt-2">{filteredLogs.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 md:col-span-2 flex flex-col justify-center items-start">
           <h3 className="text-lg font-semibold text-slate-800 mb-2 flex items-center gap-2">
             <SparklesIcon className="text-purple-500" />
             AI Insights
           </h3>
           <p className="text-sm text-slate-600 mb-3">Generate a smart summary of usage trends and inventory health using Gemini.</p>
           <button 
            onClick={handleGenerateReport}
            disabled={loadingAi}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
           >
             {loadingAi ? 'Analyzing...' : 'Generate Report'}
           </button>
        </div>
      </div>

      {/* AI Report Result */}
      {aiReport && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100 ring-4 ring-purple-50/50">
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Analysis Report</h3>
          <div className="prose prose-sm max-w-none text-slate-700">
            <pre className="whitespace-pre-wrap font-sans">{aiReport}</pre>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-6">Usage Distribution</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
              <YAxis tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{fill: '#f1f5f9'}}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={50} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between gap-4 items-end">
          <div className="space-y-1 w-full sm:w-auto">
            <h3 className="text-lg font-bold text-slate-800">Detailed Logs</h3>
            <p className="text-sm text-slate-500">View and filter raw submission data</p>
          </div>
          
          <div className="flex gap-4 w-full sm:w-auto">
             <div className="flex-1">
               <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Filter by Date</label>
               <input 
                 type="date" 
                 value={filterDate} 
                 onChange={(e) => setFilterDate(e.target.value)}
                 className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
               />
             </div>
             <div className="flex-1">
               <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Filter by Developer</label>
               <input 
                 type="text" 
                 placeholder="Search name..." 
                 value={filterDev}
                 onChange={(e) => setFilterDev(e.target.value)}
                 className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
               />
             </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-medium">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Developer</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Accessories</th>
                <th className="px-6 py-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length > 0 ? (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium">{log.date}</td>
                    <td className="px-6 py-4 text-slate-900 font-medium">{log.userName}</td>
                    <td className="px-6 py-4">{log.userRole}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {log.accessories.map(accId => {
                           const acc = ACCESSORY_INVENTORY.find(i => i.id === accId);
                           return acc ? (
                             <span key={accId} className="inline-block px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs border border-indigo-100">
                               {acc.name}
                             </span>
                           ) : null;
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 max-w-xs truncate">{log.remarks || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    No logs found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
