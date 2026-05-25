import React, { useState, useEffect } from 'react';
import { PenTool, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../api/axios';

const LogDowntime = () => {
  const [machines, setMachines] = useState([]);
  const [formData, setFormData] = useState({
    machineId: '',
    reasonCategory: 'MECHANICAL',
    reasonText: '',
    shift: 'MORNING'
  });
  
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchMachines = async () => {
      try {
        const response = await api.get('/api/machines');
        setMachines(response.data || []);
      } catch (error) {
        console.error("Error fetching machines:", error);
      }
    };
    fetchMachines();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    setIsSubmitting(true);
    
    if (!formData.machineId) {
       setStatus({ type: 'error', message: 'Please select a machine.' });
       setIsSubmitting(false);
       return;
    }

    try {
      await api.post('/api/downtime', formData);
      setStatus({ type: 'success', message: 'Downtime logged successfully!' });
      // Reset form
      setFormData({
        machineId: '',
        reasonCategory: 'MECHANICAL',
        reasonText: '',
        shift: 'MORNING'
      });
      
      // Clear success message after 3 seconds
      setTimeout(() => setStatus({ type: '', message: '' }), 3000);
    } catch (error) {
      setStatus({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to log downtime. Please try again.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <PenTool className="text-primary-500" />
          Log Downtime
        </h1>
        <p className="text-slate-400 mt-2">Record a new machine stoppage event.</p>
      </div>

      <div className="glass-panel p-6 sm:p-8">
        {status.message && (
          <div className={`p-4 rounded-lg mb-6 flex items-center gap-3 border ${
            status.type === 'success' 
              ? 'bg-green-500/10 border-green-500/30 text-green-400' 
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}>
            {status.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <p>{status.message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Machine</label>
              <select
                name="machineId"
                value={formData.machineId}
                onChange={handleChange}
                className="input-field w-full"
                required
              >
                <option value="" disabled>Select a machine...</option>
                {machines.map(m => (
                  <option key={m.id || m._id} value={m.id || m._id}>
                    {m.name} ({m.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Shift</label>
              <select
                name="shift"
                value={formData.shift}
                onChange={handleChange}
                className="input-field w-full"
                required
              >
                <option value="MORNING">Morning</option>
                <option value="EVENING">Evening</option>
                <option value="NIGHT">Night</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Reason Category</label>
            <select
              name="reasonCategory"
              value={formData.reasonCategory}
              onChange={handleChange}
              className="input-field w-full"
              required
            >
              <option value="MECHANICAL">Mechanical</option>
              <option value="ELECTRICAL">Electrical</option>
              <option value="MATERIAL">Material</option>
              <option value="HUMAN_ERROR">Human Error</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Reason Description</label>
            <textarea
              name="reasonText"
              value={formData.reasonText}
              onChange={handleChange}
              className="input-field w-full min-h-[120px] resize-y"
              placeholder="Provide details about the issue..."
              required
            ></textarea>
          </div>

          <div className="pt-4 border-t border-slate-700/50 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center gap-2"
            >
              {isSubmitting ? (
                <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
              ) : (
                <>
                  <PenTool className="w-5 h-5" />
                  <span>Log Downtime</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogDowntime;
