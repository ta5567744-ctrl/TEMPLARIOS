import React from 'react';
import { Shield } from 'lucide-react';
import { User } from '@/types';

export function FIFACard({ user }: { user: User | null }) {
  if (!user) return null;

  // Use stats from user or default to 0
  const stats = (user as any).stats || {
    overall: 0,
    speed: 0,
    agility: 0,
    strength: 0,
    passing: 0,
    iq: 0,
  };

  return (
    <div className="flex justify-center items-center p-4">
      {/* Contenedor de la carta con proporciones de carta TCG */}
      <div className="relative w-72 h-[420px] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-[#D4AF37] via-[#AA8C2C] to-[#121212] p-1 transform transition-transform hover:scale-105 duration-300">
        {/* Borde interior */}
        <div className="absolute inset-1 border-2 border-[#F3E5AB]/30 rounded-xl z-10 pointer-events-none"></div>
        
        {/* Fondo interior */}
        <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] bg-black/80 rounded-xl flex flex-col items-center p-4 relative overflow-hidden">
          
          {/* Brillo superior */}
          <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none"></div>

          {/* Header de la carta (Overall y Posición) */}
          <div className="w-full flex justify-between items-start z-20">
            <div className="flex flex-col items-center">
              <span className="text-4xl font-black text-[#F3E5AB] leading-none tracking-tighter">{stats.overall}</span>
              <span className="text-lg font-bold text-white/90">{user.position || 'N/A'}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Shield className="w-8 h-8 text-[#D4AF37]" />
              <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest">PRO</span>
            </div>
          </div>

          {/* Imagen del Jugador */}
          <div className="w-32 h-32 mt-2 mb-2 relative z-20">
            <img 
              src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.firstName}${user.lastName}&backgroundColor=f3f4f6`} 
              alt="Player Avatar" 
              className="w-full h-full object-cover rounded-full border-4 border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.5)] bg-gray-100"
            />
          </div>

          {/* Nombre */}
          <div className="w-full text-center border-b border-[#D4AF37]/30 pb-2 mb-3 z-20">
            <h2 className="text-2xl font-black text-white uppercase tracking-wider">
              {user.lastName}
            </h2>
          </div>

          {/* Estadísticas (Grid 2 columnas) */}
          <div className="w-full grid grid-cols-2 gap-x-6 gap-y-2 px-2 z-20">
            <StatRow label="PAC" value={stats.speed} />
            <StatRow label="AGI" value={stats.agility} />
            <StatRow label="PAS" value={stats.passing} />
            <StatRow label="STR" value={stats.strength} />
            <StatRow label="IQ" value={stats.iq} />
            <StatRow label="OVR" value={stats.overall} />
          </div>

          {/* Footer */}
          <div className="absolute bottom-3 w-full text-center z-20">
            <div className="flex justify-center items-center gap-2">
              <span className="w-6 h-4 bg-white rounded-sm inline-block border border-gray-300 relative overflow-hidden">
                 {/* Bandera de México (Placeholder) */}
                 <div className="absolute inset-0 flex">
                   <div className="w-1/3 h-full bg-green-600"></div>
                   <div className="w-1/3 h-full bg-white flex items-center justify-center"><div className="w-1 h-1 bg-yellow-900 rounded-full"></div></div>
                   <div className="w-1/3 h-full bg-red-600"></div>
                 </div>
              </span>
              <span className="text-xs font-bold text-[#D4AF37] tracking-widest uppercase">Templarios Flag Pro</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function StatRow({ label, value }: { label: string, value: number }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm font-bold text-white">{value}</span>
      <span className="text-sm font-medium text-white/60">{label}</span>
    </div>
  );
}
