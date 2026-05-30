import React, { useState, useEffect } from 'react';
import StudentLogin from '../pages/StudentLogin';
import StudentRegister from '../pages/StudentRegister';
import StudentDashboard from '../pages/StudentDashboard';
import AdminLogin from '../pages/AdminLogin';

export default function AppRoutes() {
  const [page, setPage] = useState(() => {
    const loggedIn = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');
    return loggedIn ? 'dashboard' : 'login';
  });

  useEffect(() => {
    // 1. If sessionStorage is empty, check localStorage first (in case of Remember Me)
    if (!sessionStorage.getItem('loggedInUser')) {
      const localUser = localStorage.getItem('loggedInUser');
      const localRole = localStorage.getItem('userRole');
      if (localUser && localRole) {
        sessionStorage.setItem('loggedInUser', localUser);
        sessionStorage.setItem('userRole', localRole);
        setPage('dashboard');
      }
    }

    const handleStorageChange = (e) => {
      if (e.key === 'requestSession') {
        // Another tab requested the session. If we are logged in, share it.
        const user = sessionStorage.getItem('loggedInUser');
        const role = sessionStorage.getItem('userRole');
        if (user && role) {
          localStorage.setItem('sessionData', JSON.stringify({ user, role }));
          setTimeout(() => {
            localStorage.removeItem('sessionData');
          }, 100);
        }
      } else if (e.key === 'sessionData' && e.newValue) {
        // We received shared session data from another tab
        try {
          const { user, role } = JSON.parse(e.newValue);
          if (user && role) {
            sessionStorage.setItem('loggedInUser', user);
            sessionStorage.setItem('userRole', role);
            setPage('dashboard');
          }
        } catch (err) {
          console.error('Failed to parse shared session data', err);
        }
      } else if (e.key === 'session_login' && e.newValue) {
        // We received shared login from another tab
        try {
          const { user, role, remember } = JSON.parse(e.newValue);
          if (user && role) {
            if (remember) {
              localStorage.setItem('loggedInUser', user);
              localStorage.setItem('userRole', role);
            } else {
              localStorage.removeItem('loggedInUser');
              localStorage.removeItem('userRole');
            }
            sessionStorage.setItem('loggedInUser', user);
            sessionStorage.setItem('userRole', role);
            setPage('dashboard');
          }
        } catch (err) {
          console.error('Failed to parse login broadcast data', err);
        }
      } else if (e.key === 'session_logout') {
        // We received logout broadcast from another tab
        localStorage.removeItem('loggedInUser');
        localStorage.removeItem('userRole');
        sessionStorage.removeItem('loggedInUser');
        sessionStorage.removeItem('userRole');
        setPage('login');
      } else if (e.key === 'loggedInUser') {
        const loggedIn = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');
        if (!loggedIn) {
          sessionStorage.removeItem('loggedInUser');
          sessionStorage.removeItem('userRole');
          setPage('login');
        } else {
          setPage('dashboard');
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Request session from other tabs on startup if we are not logged in
    if (!sessionStorage.getItem('loggedInUser')) {
      localStorage.setItem('requestSession', Date.now().toString());
      setTimeout(() => {
        localStorage.removeItem('requestSession');
      }, 100);
    }

    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLoginSuccess = (user, role = 'student', remember = false) => {
    const finalUser = user || 'demo_user';
    if (remember) {
      localStorage.setItem('loggedInUser', finalUser);
      localStorage.setItem('userRole', role);
    } else {
      localStorage.removeItem('loggedInUser');
      localStorage.removeItem('userRole');
    }
    sessionStorage.setItem('loggedInUser', finalUser);
    sessionStorage.setItem('userRole', role);

    // Broadcast login to other tabs
    localStorage.setItem('session_login', JSON.stringify({ user: finalUser, role, remember }));
    setTimeout(() => {
      localStorage.removeItem('session_login');
    }, 100);

    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    localStorage.removeItem('userRole');
    sessionStorage.removeItem('loggedInUser');
    sessionStorage.removeItem('userRole');

    // Broadcast logout to other tabs
    localStorage.setItem('session_logout', Date.now().toString());
    setTimeout(() => {
      localStorage.removeItem('session_logout');
    }, 100);

    setPage('login');
  };

  if (page === 'login') {
    return (
      <StudentLogin
        onNavigateRegister={() => setPage('register')}
        onNavigateAdmin={() => setPage('admin-login')}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  if (page === 'register') {
    return (
      <StudentRegister
        onNavigateLogin={() => setPage('login')}
        onRegisterSuccess={handleLoginSuccess}
      />
    );
  }

  if (page === 'admin-login') {
    return (
      <AdminLogin
        onLoginSuccess={handleLoginSuccess}
        onNavigateStudent={() => setPage('login')}
      />
    );
  }

  return (
    <StudentDashboard
      onNavigateLogin={handleLogout}
      onNavigateAdmin={() => setPage('admin-login')}
    />
  );
}
