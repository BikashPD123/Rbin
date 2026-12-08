import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const AdminRoute = ({ children }) => {
  const { currentUser } = useApp();
  const location = useLocation();

  if (!currentUser || !currentUser.email || currentUser.role !== 'super_admin') {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};
