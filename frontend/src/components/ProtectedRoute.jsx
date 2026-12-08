import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const ProtectedRoute = ({ children }) => {
  const { currentUser } = useApp();
  const location = useLocation();

  if (!currentUser || !currentUser.email) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

