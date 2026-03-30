import React, { useState } from 'react';
import { BirthdayDashboard } from './components/BirthdayDashboard';
import { InventoryManager } from './components/InventoryManager';
import { BillingPanel } from './components/BillingPanel';
import { StatsOverview } from './components/StatsOverview';
import { PlayerDirectory } from './components/PlayerDirectory';
import { Gift, Shirt, DollarSign, BarChart3, Users } from 'lucide-react';

type Tab = 'dashboard' | 'inventory' | 'billing' | 'stats' | 'directory';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('directory');

  const tabs = [
    { id: 'directory', label: 'Directorio', icon: Users },
    { id: 'dashboard', label: 'Cumpleaños', icon: Gift },
    { id: 'inventory', label: 'Inventario', icon: Shirt },
    { id: 'billing', label: 'Cobranza', icon: DollarSign },
    { id: 'stats', label: 'Estadísticas', icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-templario-black)] tracking-tight">Módulo Admin</h1>
        <p className="text-gray-500 mt-1">Control financiero, operativo y estadísticas del equipo.</p>
      </div>

      {/* Navegación por pestañas */}
      <div className="flex overflow-x-auto border-b border-gray-200 hide-scrollbar">
        <div className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-[var(--color-templario-gold)] text-[var(--color-templario-black)]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contenido de la pestaña activa */}
      <div className="mt-6">
        {activeTab === 'directory' && <PlayerDirectory />}
        {activeTab === 'dashboard' && <BirthdayDashboard />}
        {activeTab === 'inventory' && <InventoryManager />}
        {activeTab === 'billing' && <BillingPanel />}
        {activeTab === 'stats' && <StatsOverview />}
      </div>
    </div>
  );
}
