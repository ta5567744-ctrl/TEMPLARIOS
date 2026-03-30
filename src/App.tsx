/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { AuthProvider, useAuth } from '@/features/auth/AuthContext';
import { Login } from '@/features/auth/components/Login';
import { CoachDashboard } from '@/features/coach/CoachDashboard';
import { AdminDashboard } from '@/features/admin/AdminDashboard';
import { PlayerDashboard } from '@/features/player/PlayerDashboard';

// Componente para proteger rutas según autenticación y rol
function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[var(--color-templario-gray-light)]">Cargando...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/player" replace />} />
            <Route path="admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="coach" element={<ProtectedRoute allowedRoles={['admin', 'coach']}><CoachDashboard /></ProtectedRoute>} />
            <Route path="player" element={<ProtectedRoute allowedRoles={['admin', 'coach', 'player', 'parent']}><PlayerDashboard /></ProtectedRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

