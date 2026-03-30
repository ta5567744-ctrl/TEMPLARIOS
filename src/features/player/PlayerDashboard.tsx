import React from 'react';
import { FIFACard } from './components/FIFACard';
import { ActionableFeedback } from './components/ActionableFeedback';
import { Leaderboard } from './components/Leaderboard';
import { Button } from '@/components/ui/Button';
import { Activity, Hand } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { toast } from 'sonner';

export function PlayerDashboard() {
  const { user } = useAuth();

  const handleRequestEvaluation = () => {
    toast.success('Solicitud de nueva evaluación física enviada al Coach.');
  };

  const handleRequestCallup = () => {
    toast.success('Solicitud de convocatoria enviada al Coach.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-templario-black)] tracking-tight">Mi Perfil</h1>
          <p className="text-gray-500 mt-1">Estadísticas, progreso y ranking del equipo.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Button onClick={handleRequestEvaluation} variant="outline" className="flex-1 md:flex-none flex items-center gap-2">
            <Activity className="w-4 h-4" />
            <span className="hidden sm:inline">Solicitar</span> Evaluación
          </Button>
          <Button onClick={handleRequestCallup} className="flex-1 md:flex-none flex items-center gap-2">
            <Hand className="w-4 h-4" />
            <span className="hidden sm:inline">Solicitar</span> Convocatoria
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Columna Izquierda: FIFA Card */}
        <div className="lg:col-span-4 flex justify-center lg:justify-start">
          <FIFACard user={user} />
        </div>

        {/* Columna Central: Feedback IA */}
        <div className="lg:col-span-4">
          <ActionableFeedback />
        </div>

        {/* Columna Derecha: Leaderboard */}
        <div className="lg:col-span-4">
          <Leaderboard />
        </div>
      </div>
    </div>
  );
}
