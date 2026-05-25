import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Wrench } from 'lucide-react';
import api from '../api/axios';

const OpenIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState(null);

  const fetchOpenIssues = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/downtime/open');
      setIssues(response.data || []);
    } catch (error) {
      console.error("Error fetching open issues:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpenIssues();
  }, []);

  const handleResolve = async (id) => {
    try {
      setResolvingId(id);
      await api.put(`/api/downtime/${id}/resolve`);
      // Refresh list
      await fetchOpenIssues();
    } catch (error) {
      console.error("Error resolving issue:", error);
      alert("Failed to resolve issue. Please try again.");
    } finally {
      setResolvingId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getDuration = (startTime) => {
     if(!startTime) return 'N/A';
     const start = new Date(startTime);
     const now = new Date();
     const diffMs = now - start;
     const diffMins = Math.floor(diffMs / 60000);
     const hours = Math.floor(diffMins / 60);
     const mins = diffMins % 60;
     
     if (hours > 0) {
        return `${hours}h ${mins}m`;
     }
     return `${mins}m`;
  };

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Wrench className="text-primary-500" />
          Open Issues
        </h1>
        <p className="text-slate-400 mt-2">Manage and resolve currently active machine downtimes.</p>
      </div>

      <div className="glass-panel overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></span>
          </div>
        ) : issues.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-green-500/50 mb-3" />
            <p className="text-lg">No open issues right now.</p>
            <p className="text-sm">All machines are operational or issues are resolved.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-dark-900/50 border-b border-slate-700/50">
                  <th className="py-4 px-6 text-sm font-semibold text-slate-300">Machine</th>
                  <th className="py-4 px-6 text-sm font-semibold text-slate-300">Category</th>
                  <th className="py-4 px-6 text-sm font-semibold text-slate-300">Description</th>
                  <th className="py-4 px-6 text-sm font-semibold text-slate-300">Started</th>
                  <th className="py-4 px-6 text-sm font-semibold text-slate-300">Duration</th>
                  <th className="py-4 px-6 text-sm font-semibold text-slate-300 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => (
                  <tr key={issue.id || issue._id} className="border-b border-slate-700/30 hover:bg-slate-800/20 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                        <span className="font-medium text-slate-200">
                          {issue.machine?.name || issue.machineId || 'Unknown'}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-300">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-700 text-slate-200">
                         {issue.reasonCategory}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-300 max-w-xs truncate" title={issue.reasonText}>
                      {issue.reasonText}
                    </td>
                    <td className="py-4 px-6 text-slate-400 text-sm">
                      {formatDate(issue.startTime)}
                    </td>
                    <td className="py-4 px-6">
                       <div className="flex items-center gap-1.5 text-amber-400 text-sm">
                          <Clock className="w-4 h-4" />
                          {getDuration(issue.startTime)}
                       </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleResolve(issue.id || issue._id)}
                        disabled={resolvingId === (issue.id || issue._id)}
                        className="btn-secondary text-sm py-1.5 px-3 flex items-center gap-1.5 ml-auto hover:bg-green-500/20 hover:text-green-400 hover:border-green-500/50"
                      >
                        {resolvingId === (issue.id || issue._id) ? (
                          <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></span>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Mark Resolved</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OpenIssues;
