import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import api from '../api/axios';

const Machines = () => {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMachine, setNewMachine] = useState({ machineCode: '', machineName: '', location: '' });

  // Edit status state
  const [editingId, setEditingId] = useState(null);
  const [editingStatus, setEditingStatus] = useState('');

  const fetchMachines = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/machines');
      setMachines(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching machines:', err);
      setError('Failed to load machines.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMachines();
  }, []);

  const handleAddMachine = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/machines', newMachine);
      setNewMachine({ machineCode: '', machineName: '', location: '' });
      setShowAddForm(false);
      fetchMachines();
    } catch (err) {
      console.error('Error adding machine:', err);
      setError('Failed to add machine.');
    }
  };

  const handleDeleteMachine = async (id) => {
    if (!window.confirm('Are you sure you want to delete this machine?')) return;
    try {
      await api.delete(`/api/machines/${id}`);
      fetchMachines();
    } catch (err) {
      console.error('Error deleting machine:', err);
      setError('Failed to delete machine.');
    }
  };

  const startEditingStatus = (machine) => {
    setEditingId(machine.id || machine._id);
    setEditingStatus(machine.status);
  };

  const handleUpdateStatus = async (id) => {
    try {
      await api.put(`/api/machines/${id}`, { status: editingStatus });
      setEditingId(null);
      setEditingStatus('');
      fetchMachines();
    } catch (err) {
      console.error('Error updating status:', err);
      setError('Failed to update status.');
    }
  };

  const cancelEditingStatus = () => {
    setEditingId(null);
    setEditingStatus('');
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'RUNNING':
        return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'DOWN':
        return 'bg-red-500/20 text-red-400 border border-red-500/30';
      case 'MAINTENANCE':
        return 'bg-orange-500/20 text-orange-400 border border-orange-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Machine Management</h1>
          <p className="text-slate-400 text-sm mt-1">Manage machines and monitor their current statuses.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors"
        >
          {showAddForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
          {showAddForm ? 'Cancel' : 'Add Machine'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-md text-red-400 text-sm">
          {error}
        </div>
      )}

      {showAddForm && (
        <div className="glass-panel p-6 rounded-xl bg-dark-900 border border-slate-700/50 shadow-xl">
          <h2 className="text-lg font-semibold text-slate-200 mb-4">Add New Machine</h2>
          <form onSubmit={handleAddMachine} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Machine Code</label>
              <input
                type="text"
                required
                value={newMachine.machineCode}
                onChange={(e) => setNewMachine({ ...newMachine, machineCode: e.target.value })}
                className="input-field w-full bg-dark-800 border border-slate-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-primary-500"
                placeholder="e.g. CNC-01"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Machine Name</label>
              <input
                type="text"
                required
                value={newMachine.machineName}
                onChange={(e) => setNewMachine({ ...newMachine, machineName: e.target.value })}
                className="input-field w-full bg-dark-800 border border-slate-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-primary-500"
                placeholder="e.g. Alpha Lathe"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Location</label>
              <input
                type="text"
                required
                value={newMachine.location}
                onChange={(e) => setNewMachine({ ...newMachine, location: e.target.value })}
                className="input-field w-full bg-dark-800 border border-slate-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-primary-500"
                placeholder="e.g. Floor 1"
              />
            </div>
            <div className="md:col-span-3 flex justify-end mt-2">
              <button type="submit" className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors text-sm font-medium">
                Save Machine
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="glass-panel rounded-xl bg-dark-900 border border-slate-700/50 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="text-xs text-slate-400 bg-dark-800/50 uppercase border-b border-slate-700/50">
              <tr>
                <th className="px-6 py-4 font-medium">Code</th>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Location</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">Loading machines...</td>
                </tr>
              ) : machines.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">No machines found.</td>
                </tr>
              ) : (
                machines.map((machine) => {
                  const mId = machine.id || machine._id;
                  const isEditing = editingId === mId;

                  return (
                    <tr key={mId} className="border-b border-slate-700/30 hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-200">{machine.machineCode}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{machine.machineName}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{machine.location}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {isEditing ? (
                          <div className="flex items-center space-x-2">
                            <select
                              value={editingStatus}
                              onChange={(e) => setEditingStatus(e.target.value)}
                              className="bg-dark-800 border border-slate-600 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                            >
                              <option value="RUNNING">RUNNING</option>
                              <option value="DOWN">DOWN</option>
                              <option value="MAINTENANCE">MAINTENANCE</option>
                            </select>
                            <button onClick={() => handleUpdateStatus(mId)} className="p-1 text-green-400 hover:bg-green-400/10 rounded transition-colors" title="Save">
                              <Check className="w-4 h-4" />
                            </button>
                            <button onClick={cancelEditingStatus} className="p-1 text-slate-400 hover:bg-slate-700 rounded transition-colors" title="Cancel">
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium tracking-wide ${getStatusBadgeClass(machine.status)}`}>
                            {machine.status || 'UNKNOWN'}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-3">
                          {!isEditing && (
                            <button
                              onClick={() => startEditingStatus(machine)}
                              className="text-primary-400 hover:text-primary-300 transition-colors"
                              title="Edit Status"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteMachine(mId)}
                            className="text-red-400 hover:text-red-300 transition-colors"
                            title="Delete Machine"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Machines;
