import React, { useState, useEffect } from 'react';
import { Download, Calendar, BarChart2, AlertCircle } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import api from '../api/axios';

const Reports = () => {
  // Default date range (last 7 days)
  const defaultTo = new Date();
  const defaultFrom = new Date();
  defaultFrom.setDate(defaultFrom.getDate() - 7);

  const [dateRange, setDateRange] = useState({
    from: defaultFrom.toISOString().split('T')[0],
    to: defaultTo.toISOString().split('T')[0]
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Data states
  const [downtimeByMachine, setDowntimeByMachine] = useState([]);
  const [downtimeByShift, setDowntimeByShift] = useState([]);
  const [topReasons, setTopReasons] = useState([]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = { from: dateRange.from, to: dateRange.to };
      
      const [machineRes, shiftRes, reasonsRes] = await Promise.all([
        api.get('/api/reports/by-machine', { params }),
        api.get('/api/reports/by-shift', { params }),
        api.get('/api/reports/top-reasons', { params })
      ]);

      setDowntimeByMachine(machineRes.data || []);
      setDowntimeByShift(shiftRes.data || []);
      setTopReasons(reasonsRes.data || []);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError('Failed to load report data. Please check your connection or try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange]);

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange((prev) => ({ ...prev, [name]: value }));
  };

  const exportToCSV = () => {
    if (!topReasons.length) return;
    
    // Headers
    const headers = ['Reason', 'Occurrences', 'Total Downtime (Hours)'];
    
    // Rows
    const rows = topReasons.map(r => [
      `"${r.reason || 'Unknown'}"`, 
      r.occurrences || 0, 
      r.totalHours ? r.totalHours.toFixed(2) : 0
    ]);
    
    // Combine
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `top_downtime_reasons_${dateRange.from}_to_${dateRange.to}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Custom Tooltip for Recharts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-800 border border-slate-700 p-3 rounded-md shadow-xl">
          <p className="text-slate-200 font-medium mb-1">{label}</p>
          <p className="text-primary-400 text-sm">
            {`Total Downtime: ${payload[0].value} hrs`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Reports & Analytics</h1>
          <p className="text-slate-400 text-sm mt-1">Analyze machine performance and downtime trends.</p>
        </div>

        <div className="glass-panel flex items-center p-2 rounded-lg bg-dark-900 border border-slate-700/50 shadow-sm gap-3">
          <Calendar className="w-5 h-5 text-slate-400 ml-2" />
          <div className="flex items-center gap-2">
            <input
              type="date"
              name="from"
              value={dateRange.from}
              onChange={handleDateChange}
              className="bg-dark-800 border border-slate-700 rounded px-2 py-1 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
            />
            <span className="text-slate-500">to</span>
            <input
              type="date"
              name="to"
              value={dateRange.to}
              onChange={handleDateChange}
              className="bg-dark-800 border border-slate-700 rounded px-2 py-1 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-md text-red-400 text-sm flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Downtime By Machine Chart */}
            <div className="glass-panel p-6 rounded-xl bg-dark-900 border border-slate-700/50 shadow-xl">
              <div className="flex items-center mb-6">
                <BarChart2 className="w-5 h-5 text-primary-400 mr-2" />
                <h2 className="text-lg font-semibold text-slate-200">Downtime by Machine (Hours)</h2>
              </div>
              <div className="h-72 w-full">
                {downtimeByMachine.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={downtimeByMachine} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="machineName" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="totalHours" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-500 text-sm">No data available for this period.</div>
                )}
              </div>
            </div>

            {/* Downtime By Shift Chart */}
            <div className="glass-panel p-6 rounded-xl bg-dark-900 border border-slate-700/50 shadow-xl">
              <div className="flex items-center mb-6">
                <BarChart2 className="w-5 h-5 text-purple-400 mr-2" />
                <h2 className="text-lg font-semibold text-slate-200">Downtime by Shift (Hours)</h2>
              </div>
              <div className="h-72 w-full">
                {downtimeByShift.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={downtimeByShift} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="shift" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="totalHours" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-500 text-sm">No data available for this period.</div>
                )}
              </div>
            </div>
          </div>

          {/* Top Reasons Table */}
          <div className="glass-panel rounded-xl bg-dark-900 border border-slate-700/50 shadow-xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-700/50 flex justify-between items-center bg-dark-800/20">
              <h2 className="text-lg font-semibold text-slate-200">Top Downtime Reasons</h2>
              <button
                onClick={exportToCSV}
                disabled={topReasons.length === 0}
                className="flex items-center px-3 py-1.5 bg-dark-800 hover:bg-dark-700 text-slate-200 text-sm rounded-md border border-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 mr-2 text-primary-400" />
                Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs text-slate-400 bg-dark-800/50 uppercase border-b border-slate-700/50">
                  <tr>
                    <th className="px-6 py-4 font-medium">Reason</th>
                    <th className="px-6 py-4 font-medium text-right">Occurrences</th>
                    <th className="px-6 py-4 font-medium text-right">Total Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {topReasons.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-slate-500">No data available for this period.</td>
                    </tr>
                  ) : (
                    topReasons.map((item, idx) => (
                      <tr key={idx} className="border-b border-slate-700/30 hover:bg-slate-800/20 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-200">{item.reason || 'Not Specified'}</td>
                        <td className="px-6 py-4 text-right">{item.occurrences}</td>
                        <td className="px-6 py-4 text-right text-primary-300 font-medium">{item.totalHours ? item.totalHours.toFixed(2) : '0.00'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
