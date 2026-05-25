import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Placeholder components
const Login = () => <div className="p-8 text-center">Login Page</div>;
const Dashboard = () => <div className="p-8 text-center">Dashboard Page</div>;
const LogDowntime = () => <div className="p-8 text-center">Log Downtime Page</div>;
const OpenIssues = () => <div className="p-8 text-center">Open Issues Page</div>;
const Machines = () => <div className="p-8 text-center">Machines Page</div>;
const Reports = () => <div className="p-8 text-center">Reports Page</div>;
const AlertSettings = () => <div className="p-8 text-center">Alert Settings Page</div>;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route element={<Layout />}>
          <Route 
            path="/" 
            element={
              <ProtectedRoute allowedRoles={['OPERATOR', 'SUPERVISOR', 'MANAGER']}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/log-downtime" 
            element={
              <ProtectedRoute allowedRoles={['OPERATOR', 'SUPERVISOR', 'MANAGER']}>
                <LogDowntime />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/open-issues" 
            element={
              <ProtectedRoute allowedRoles={['OPERATOR', 'SUPERVISOR', 'MANAGER']}>
                <OpenIssues />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/machines" 
            element={
              <ProtectedRoute allowedRoles={['MANAGER']}>
                <Machines />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/reports" 
            element={
              <ProtectedRoute allowedRoles={['SUPERVISOR', 'MANAGER']}>
                <Reports />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/alerts" 
            element={
              <ProtectedRoute allowedRoles={['MANAGER']}>
                <AlertSettings />
              </ProtectedRoute>
            } 
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
