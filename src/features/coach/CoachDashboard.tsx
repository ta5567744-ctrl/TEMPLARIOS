import React, { useState } from 'react';
import { AttendanceManager } from './components/AttendanceManager';
import { MatchEvaluator } from './components/MatchEvaluator';
import { PhysicalEvaluations } from './components/PhysicalEvaluations';
import { CallupManager } from './components/CallupManager';
import { EventManager } from './components/EventManager';
import { ClipboardList, Activity, Trophy, Users, Calendar } from 'lucide-react';

type Tab = 'attendance' | 'match' | 'physical' | 'callup' | 'events';

export function CoachDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('events');

  const tabs = [
    { id: 'events', label: 'Eventos', icon: Calendar },
    { id: 'attendance', label: 'Asistencia', icon: ClipboardList },
    { id: 'match', label: 'Evaluación Partido', icon: Trophy },
    { id: 'physical', label: 'Evaluación Física', icon: Activity },
    { id: 'callup', label: 'Convocatorias', icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-templario-black)] tracking-tight">Módulo Coach</h1>
        <p className="text-gray-500 mt-1">Operatividad en campo, evaluaciones y convocatorias.</p>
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
        {activeTab === 'events' && <EventManager />}
        {activeTab === 'attendance' && <AttendanceManager />}
        {activeTab === 'match' && <MatchEvaluator />}
        {activeTab === 'physical' && <PhysicalEvaluations />}
        {activeTab === 'callup' && <CallupManager />}
      </div>
    </div>
  );
}
