import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleRoute = ({ roles, allowedRoles, children }) => {
  const { user } = useAuth();
  const validRoles = roles || allowedRoles || [];

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!validRoles.includes(user.role)) {
    // Redirect to default dashboard based on role
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'receptionist') return <Navigate to="/receptionist/dashboard" replace />;
    if (user.role === 'employee') return <Navigate to="/employee/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return children ? children : <Outlet />;
};


export default RoleRoute;
