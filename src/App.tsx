import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import LoginRegister from './pages/LoginRegister';
import StudentDashboard from './pages/StudentDashboard';
import UploadCertificate from './pages/UploadCertificate';
import CollegeDashboard from './pages/CollegeDashboard';
import PublicProfile from './pages/PublicProfile';

// Route Guard for logged-in sessions with optional role filters
function ProtectedRoute({ children, allowedRole }: { children: React.ReactNode; allowedRole?: 'student' | 'college' }) {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    return <Navigate to={user?.role === 'college' ? '/college' : '/student'} replace />;
  }

  return <>{children}</>;
}

// Handler for root path "/" redirection
function RootRedirect() {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user?.role === 'college' ? '/college' : '/student'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Navbar />
        <main className="flex-1">
          <Routes>
            {/* Public Read-Only Passport Link */}
            <Route path="/profile/:dsid" element={<PublicProfile />} />

            {/* Authentication Gateway */}
            <Route path="/login" element={<LoginRegister />} />

            {/* Student Protected Portal */}
            <Route 
              path="/student" 
              element={
                <ProtectedRoute allowedRole="student">
                  <StudentDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/upload-certificate" 
              element={
                <ProtectedRoute allowedRole="student">
                  <UploadCertificate />
                </ProtectedRoute>
              } 
            />

            {/* College Administration Protected Portal */}
            <Route 
              path="/college" 
              element={
                <ProtectedRoute allowedRole="college">
                  <CollegeDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Root & Catch-All Fallbacks */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
