import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import components
import Sidebar from './components/Sidebar';
import Dashboard from './components/pages/Dashboard';
import Expenses from './components/pages/Expenses';
import SavingsPlan from './components/pages/SavingsPlan';
import MySubscriptions from './components/pages/MySubscriptions';
import ExpenseAnalytics from './components/pages/ExpenseAnalytics';
import Homepage from './components/Homepage';
import Login from './Users/Login';
import Signup from './Users/Signup';

// Import API service
import api from './services/api';
import AuthService from './services/authService';

// Import Auth Context
import { AuthContext, useAuth } from './contexts/AuthContext';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};




// Public Route Component (redirects to dashboard if already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};


// Main App Component
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ✅ STEP 3: AUTH INIT (ONLY THIS) */
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');

    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }

    setLoading(false);
  }, []);

  /* ✅ LOGIN */
  const login = async (email, password) => {
  try {
    const response = await api.login(email, password);

    console.log("✅ LOGIN RESPONSE IN APP:", response);

    if (response.success && response.token) {
      localStorage.setItem("token", response.token);
      localStorage.setItem("userData", JSON.stringify(response.user));

      setUser(response.user);
      setIsAuthenticated(true);

      return { success: true };
    }

    return { success: false, message: response.message };

  } catch (error) {
    return { success: false, message: error.message };
  }
};


  /* ✅ SIGNUP */
  const signup = async (data) => {
    try {
      const response = await api.signup(data);

      if (response.success && response.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('userData', JSON.stringify(response.user));

        setUser(response.user);
        setIsAuthenticated(true);

        return { success: true };
      }

      return { success: false, message: response.message || 'Signup failed' };
    } catch (err) {
      console.error(err);
      return { success: false, message: 'Signup failed' };
    }
  };

  /* ✅ LOGOUT */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    setUser(null);
    setIsAuthenticated(false);
  };

  const authValue = {
    isAuthenticated,
    user,
    loading,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={authValue}>
      <Router>
        <Routes>

          {/* PUBLIC */}
          <Route path="/" element={<PublicRoute><Homepage /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />

          {/* PROTECTED */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <div className="flex h-screen">
                <Sidebar />
                <Dashboard />
              </div>
            </ProtectedRoute>
          } />

          <Route path="/expenses" element={
            <ProtectedRoute>
              <div className="flex h-screen">
                <Sidebar />
                <Expenses />
              </div>
            </ProtectedRoute>
          } />

          <Route path="/savings-plan" element={
            <ProtectedRoute>
              <div className="flex h-screen">
                <Sidebar />
                <SavingsPlan />
              </div>
            </ProtectedRoute>
          } />

          <Route path="/subscriptions" element={
            <ProtectedRoute>
              <div className="flex h-screen">
                <Sidebar />
                <MySubscriptions />
              </div>
            </ProtectedRoute>
          } />

          <Route path="/analytics" element={
            <ProtectedRoute>
              <div className="flex h-screen">
                <Sidebar />
                <ExpenseAnalytics />
              </div>
            </ProtectedRoute>
          } />

          {/* CATCH ALL */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;

