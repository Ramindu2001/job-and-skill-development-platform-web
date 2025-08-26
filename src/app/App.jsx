import './App.css';
import { Navigate, Route, Routes } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { useEffect, useState } from 'react'
import TrainerDashboard from '../pages/TrainerDashboardPage/TrainerDashboard';
import EmployerDashboard from '../pages/EmployerDashboard/EmployerDashboard';
import AddminDashboard from '../pages/AdminDashboardPage/AdminDashboardPage';
import LoginPage from '../pages/LoginPage/LoginPage';
import RegisterPage from '../pages/RegisterPage/RegisterPage';
import ForgotPassword from '../pages/ForgotPassword/ForgotPassword';
import ResetPassword from '../pages/ResetPassword/ResetPassword';

function App() {

  const [role, setRole] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (token) {
      try {
        const decoded = jwtDecode(token);
        const userRole = decoded.user_type;

        if (userRole) {
          setRole(userRole);
        } else {
          setRole(null);
        }
      } catch (err) {
        console.error('Invalid token');
        setRole(null);
      }
    } else {
      setRole(null);
    }
  }, []);

  const renderDashboard = () => {
    if (role === 'trainer') {
      return <TrainerDashboard />;
    } else if (role === 'employer') {
      return <EmployerDashboard />;
    } else if (role === 'admin') {
      return <AddminDashboard />;
    }
  };


  return (
    <>
      {
        role ?
          renderDashboard()
          :
          <Routes>
            <Route path="*" element={<Navigate to={'/login'} />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Routes>
      }
    </>
  );
}

export default App;
