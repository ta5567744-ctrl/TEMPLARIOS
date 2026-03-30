import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Shield, Users, LayoutDashboard, UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

export function Layout() {
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { path: '/admin', label: 'Admin', icon: LayoutDashboard, roles: ['admin'] },
    { path: '/coach', label: 'Coach', icon: Users, roles: ['admin', 'coach'] },
    { path: '/player', label: 'Jugador', icon: UserCircle, roles: ['admin', 'coach', 'player', 'parent'] },
  ];

  // Filtramos los items del menú según el rol del usuario
  const visibleNavItems = navItems.filter(item => user && item.roles.includes(user.role));

  return (
    <div className="min-h-screen flex bg-[var(--color-templario-gray-light)]">
      <Toaster position="top-right" richColors />
      {/* Sidebar */}
      <aside className="w-64 bg-[var(--color-templario-black)] text-white flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-[var(--color-templario-gold)] rounded-lg flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-black" />
          </div>
          <span className="font-bold text-xl tracking-tight leading-tight">Templarios<br/><span className="text-[var(--color-templario-gold)]">Flag Pro</span></span>
        </div>

        {user && (
          <div className="px-6 py-4 border-b border-gray-800 flex items-center gap-3">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.firstName} className="w-10 h-10 rounded-full bg-gray-800" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-[var(--color-templario-gold)] font-bold">
                {user.firstName[0]}
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-sm font-medium">{user.firstName} {user.lastName}</span>
              <span className="text-xs text-gray-400 capitalize">{user.role}</span>
            </div>
          </div>
        )}

        <nav className="flex-1 px-4 py-6 space-y-2">
          {visibleNavItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-[var(--color-templario-gold)] text-black font-medium' 
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <button 
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
