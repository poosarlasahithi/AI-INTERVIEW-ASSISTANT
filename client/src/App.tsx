import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastContainer } from './components/ui/Toast';

// Layout shells
import DashboardLayout from './layouts/DashboardLayout';

// Viewports
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Student Dashboards
import StudentDashboard from './pages/dashboard/StudentDashboard';
import ResumeAnalyzer from './pages/dashboard/ResumeAnalyzer';
import DsaPractice from './pages/dashboard/DsaPractice';
import HrInterview from './pages/dashboard/HrInterview';
import TechnicalInterview from './pages/dashboard/TechnicalInterview';
import MockInterview from './pages/dashboard/MockInterview';
import QuestionGenerator from './pages/dashboard/QuestionGenerator';
import CompanyPrep from './pages/dashboard/CompanyPrep';
import RoadmapPage from './pages/dashboard/RoadmapPage';
import LeaderboardPage from './pages/dashboard/LeaderboardPage';
import Achievements from './pages/dashboard/Achievements';
import ProfilePage from './pages/dashboard/ProfilePage';

// Admin dashboards
import AdminDashboard from './pages/admin/AdminDashboard';

// Error views
import NotFound from './pages/NotFound';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Landing page and auth forms */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Student Protected Layout Viewports */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<StudentDashboard />} />
              <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
              <Route path="/dsa-practice" element={<DsaPractice />} />
              <Route path="/hr-interview" element={<HrInterview />} />
              <Route path="/technical-interview" element={<TechnicalInterview />} />
              <Route path="/mock-interview" element={<MockInterview />} />
              <Route path="/question-generator" element={<QuestionGenerator />} />
              <Route path="/company-prep" element={<CompanyPrep />} />
              <Route path="/roadmap" element={<RoadmapPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/profile" element={<ProfilePage />} />
              
              {/* Admin Gate views */}
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>

            {/* Error Fallbacks */}
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>

          {/* Toast notifications container overlay */}
          <ToastContainer />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};
export default App;
