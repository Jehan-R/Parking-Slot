import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PageLoader from './PageLoader';

const AdminRoute = () => {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;
  
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  
  return <Outlet />;
};

export default AdminRoute;
