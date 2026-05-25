import React, { useState, useEffect } from 'react';
import { Activity, ServerCrash, Clock, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../api/axios';

const COLORS = ['#0ea5e9', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6'];

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalMachines: 0,
    downMachines: 0,
    todaysDowntime: 0,
    openIssues: 0
  });
  
  const [loading, setLoading] = useState(true);

  // Dummy data for charts
  const downtimePerMachine = [
    { name: 'CNC-1', downtime: 120 },
    { name: 'Press-2', downtime: 45 },
    { name: 'Lathe-A', downtime: 210 },
    { name: 'Milling-3', downtime: 30 },
    { name: 'Robot-Arm', downtime: 0 },
  ];

  const breakdownByCategory = [
    { name: 'Mechanical', value: 35 },
    { name: 'Electrical', value: 25 },
    { name: 'Human Error', value: 15 },
    { name: 'Material', value: 20 },
    { name: 'Other', value: 5 },
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Execute APIs in parallel
        const [machinesRes, openDowntimeRes, allDowntimeRes] = await Promise.all([
          api.get('/api/machines').catch(() => ({ data: [] })),
          api.get('/api/downtime/open').catch(() => ({ data: [] })),
          api.get('/api/downtime').catch(() => ({ data: [] }))
        ]);

        const machines = machinesRes.data || [];
        const openDowntimes = openDowntimeRes.data || [];
        const allDowntimes = allDowntimeRes.data || [];

        // Calculate stats
        const totalMachines = machines.length;
        const downMachines = machines.filter(m => m.status === 'DOWN').length;
        const openIssues = openDowntimes.length;

        // Calculate today's downtime in minutes
        const today = new Date().toISOString().split('T')[0];
        let todaysDowntimeMins = 0;
        
        allDowntimes.forEach(dt => {
          // Simplistic calculation: check if it started or ended today
          const startTime = new Date(dt.startTime);
          const dtDate = startTime.toISOString().split('T')[0];
          
          if (dtDate === today && dt.durationMinutes) {
             todaysDowntimeMins += dt.durationMinutes;
          }
        });

        setStats({
          totalMachines,
          downMachines,
          todaysDowntime: todaysDowntimeMins,
          openIssues
        });

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className="glass-panel p-6 flex items-center justify-between">
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-100">{value}</h3>
      </div>
      <div className={`p-4 rounded-xl bg-dark-900/50 border border-slate-700/50 ${colorClass}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-slate-100">Factory Dashboard</h1>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
           <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="Total Machines" 
              value={stats.totalMachines} 
              icon={Activity} 
              colorClass="text-blue-400"
            />
            <StatCard 
              title="Down Now" 
              value={stats.downMachines} 
              icon={ServerCrash} 
              colorClass="text-red-400"
            />
            <StatCard 
              title="Today's Downtime (min)" 
              value={stats.todaysDowntime} 
              icon={Clock} 
              colorClass="text-amber-400"
            />
            <StatCard 
              title="Open Issues" 
              value={stats.openIssues} 
              icon={AlertTriangle} 
              colorClass="text-purple-400"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Bar Chart */}
            <div className="glass-panel p-6">
              <h3 className="text-lg font-semibold text-slate-200 mb-6">Downtime Per Machine (Mins)</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={downtimePerMachine}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} />
                    <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                      itemStyle={{ color: '#14b8a6' }}
                    />
                    <Bar dataKey="downtime" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pie Chart */}
            <div className="glass-panel p-6">
              <h3 className="text-lg font-semibold text-slate-200 mb-6">Downtime By Reason</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={breakdownByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {breakdownByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                       contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      wrapperStyle={{ color: '#94a3b8' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
