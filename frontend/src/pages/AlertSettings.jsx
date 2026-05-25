import React, { useState, useEffect } from 'react';
import { Bell, Settings, Activity, Save, History } from 'lucide-react';
import api from '../api/axios';

const AlertSettings = () => {
  const [machines, setMachines] = useState([]);
  const [alertLogs, setAlertLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    machineId: '',
    maxDowntimePerWeek: '',
    maxBreakdownsPerWeek: '',
    alertEmail: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [machinesRes, logsRes] = await Promise.all([
        api.get('/api/machines'),
        api.get('/api/alerts/logs')
      ]);

      setMachines(machinesRes.data || []);
      setAlertLogs(logsRes.data || []);
      
      if (machinesRes.data && machinesRes.data.length > 0 && !formData.machineId) {
        setFormData(prev => ({ ...prev, machineId: machinesRes.data[0].id || machinesRes.data[0]._id }));
      }
    } catch (err) {
      console.error('Error fetching alert data:', err);
      setError('Failed to load alert settings or logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setError('');

    try {
      // Validate inputs
      if (!formData.machineId) throw new Error("Please select a machine");
      
      const payload = {
        machineId: formData.machineId,
        maxDowntimePerWeek: Number(formData.maxDowntimePerWeek),
        maxBreakdownsPerWeek: Number(formData.maxBreakdownsPerWeek),
        alertEmail: formData.alertEmail
      };

      await api.post('/api/alerts/threshold', payload);
      setSuccessMsg('Alert thresholds saved successfully!');
      
      // Optionally reset form except machine
      setFormData(prev => ({
        ...prev,
        maxDowntimePerWeek: '',
        maxBreakdownsPerWeek: '',
        alertEmail: ''
      }));

    } catch (err) {
      console.error('Error saving thresholds:', err);
      setError(err.message || 'Failed to save alert thresholds.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    return d.toLocaleString(undefined, { 
      year: 'numeric', month: 'short', day: 'numeric', 
      hour: '2-digit', minute:'2-digit' 
    });
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center">
          <Bell className="w-6 h-6 mr-2 text-primary-400" />
          Alert Settings & Logs
        </h1>
        <p className="text-slate-400 text-sm mt-1">Configure proactive alerts and view recent notifications.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-md text-red-400 text-sm">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-md text-green-400 text-sm">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Form */}
        <div className="glass-panel p-6 rounded-xl bg-dark-900 border border-slate-700/50 shadow-xl lg:col-span-1 h-fit">
          <div className="flex items-center mb-6 pb-4 border-b border-slate-700/50">
            <Settings className="w-5 h-5 text-slate-300 mr-2" />
            <h2 className="text-lg font-semibold text-slate-200">Set Thresholds</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Target Machine</label>
              <select
                name="machineId"
                value={formData.machineId}
                onChange={handleInputChange}
                required
                className="input-field w-full bg-dark-800 border border-slate-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-primary-500"
              >
                <option value="" disabled>Select a machine...</option>
                {machines.map(m => (
                  <option key={m.id || m._id} value={m.id || m._id}>
                    {m.machineCode} - {m.machineName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center justify-between">
                Max Downtime Per Week (Hours)
              </label>
              <input
                type="number"
                name="maxDowntimePerWeek"
                value={formData.maxDowntimePerWeek}
                onChange={handleInputChange}
                required
                min="1"
                step="0.5"
                className="input-field w-full bg-dark-800 border border-slate-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-primary-500"
                placeholder="e.g. 10"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Max Breakdowns Per Week
              </label>
              <input
                type="number"
                name="maxBreakdownsPerWeek"
                value={formData.maxBreakdownsPerWeek}
                onChange={handleInputChange}
                required
                min="1"
                className="input-field w-full bg-dark-800 border border-slate-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-primary-500"
                placeholder="e.g. 3"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Alert Recipient Email
              </label>
              <input
                type="email"
                name="alertEmail"
                value={formData.alertEmail}
                onChange={handleInputChange}
                required
                className="input-field w-full bg-dark-800 border border-slate-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-primary-500"
                placeholder="supervisor@company.com"
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary flex items-center justify-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors font-medium disabled:opacity-50"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Thresholds
              </button>
            </div>
          </form>
        </div>

        {/* Alert Logs Table */}
        <div className="glass-panel rounded-xl bg-dark-900 border border-slate-700/50 shadow-xl lg:col-span-2 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-700/50 flex items-center bg-dark-800/20">
            <History className="w-5 h-5 text-slate-300 mr-2" />
            <h2 className="text-lg font-semibold text-slate-200">Recent Alert History</h2>
          </div>
          
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs text-slate-400 bg-dark-800/50 uppercase border-b border-slate-700/50">
                <tr>
                  <th className="px-6 py-4 font-medium">Date & Time</th>
                  <th className="px-6 py-4 font-medium">Machine</th>
                  <th className="px-6 py-4 font-medium">Triggered Reason</th>
                  <th className="px-6 py-4 font-medium">Sent To</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-slate-500">Loading history...</td>
                  </tr>
                ) : alertLogs.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-500 flex flex-col items-center justify-center">
                      <Activity className="w-8 h-8 text-slate-600 mb-2" />
                      <p>No alerts have been triggered yet.</p>
                    </td>
                  </tr>
                ) : (
                  alertLogs.map((log, idx) => (
                    <tr key={log.id || log._id || idx} className="border-b border-slate-700/30 hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-slate-400">{formatDate(log.createdAt || log.timestamp)}</td>
                      <td className="px-6 py-4 font-medium text-slate-200">
                        {log.machineId?.machineCode || log.machineCode || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 text-red-400">
                        <div className="flex items-start">
                          <AlertCircle className="w-4 h-4 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{log.reason || log.message}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-400">{log.recipientEmail || log.sentTo || 'N/A'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertSettings;
