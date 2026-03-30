import React, { useState, useMemo, useEffect } from 'react';
import { User } from '@/types';
import { Button } from '@/components/ui/Button';
import { Search, MessageCircle, CheckCircle2, Circle } from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { toast } from 'sonner';

type SortOption = 'alphabetical' | 'jersey' | 'seniority' | 'position';

export function AttendanceManager() {
  const [players, setPlayers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('alphabetical');
  const [attendance, setAttendance] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'player'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setPlayers(usersData);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const toggleAttendance = (playerId: string) => {
    const newAttendance = new Set(attendance);
    if (newAttendance.has(playerId)) {
      newAttendance.delete(playerId);
    } else {
      newAttendance.add(playerId);
    }
    setAttendance(newAttendance);
  };

  const markAll = () => {
    if (attendance.size === filteredAndSortedPlayers.length) {
      setAttendance(new Set());
    } else {
      setAttendance(new Set(filteredAndSortedPlayers.map(p => p.id)));
    }
  };

  const filteredAndSortedPlayers = useMemo(() => {
    let result = players.filter(p => 
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      p.position?.toLowerCase().includes(search.toLowerCase())
    );

    result.sort((a, b) => {
      switch (sortBy) {
        case 'alphabetical':
          return a.firstName.localeCompare(b.firstName);
        case 'jersey':
          return (a.jerseyNumber || 999) - (b.jerseyNumber || 999);
        case 'seniority':
          return new Date(a.joinDate || '').getTime() - new Date(b.joinDate || '').getTime();
        case 'position':
          return (a.position || '').localeCompare(b.position || '');
        default:
          return 0;
      }
    });

    return result;
  }, [players, search, sortBy]);

  const shareToWhatsApp = () => {
    if (attendance.size === 0) {
      toast.error('Selecciona al menos un jugador para compartir la asistencia.');
      return;
    }

    const dateStr = new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    let text = `🏈 *Asistencia Templarios Flag Pro*\n📅 ${dateStr}\n\n*Jugadores Presentes (${attendance.size}):*\n`;
    
    const presentPlayers = players.filter(p => attendance.has(p.id));
    presentPlayers.forEach(p => {
      text += `✅ #${p.jerseyNumber} - ${p.firstName} ${p.lastName} (${p.position})\n`;
    });

    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    toast.success('Abriendo WhatsApp...');
  };

  if (isLoading) {
    return <LoadingSpinner text="Cargando jugadores..." className="h-[400px]" />;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-templario-black)]">Pase de Lista</h2>
          <p className="text-sm text-gray-500">Gestiona la asistencia y compártela por WhatsApp</p>
        </div>
        <Button onClick={shareToWhatsApp} className="flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white border-none">
          <MessageCircle className="w-4 h-4" />
          Finalizar y Compartir
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o posición..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-templario-gold)]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-templario-gold)] bg-white"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
        >
          <option value="alphabetical">Orden Alfabético</option>
          <option value="jersey">Número de Jersey</option>
          <option value="position">Posición</option>
          <option value="seniority">Antigüedad</option>
        </select>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
              <th className="p-4 w-16 text-center">
                <button onClick={markAll} className="hover:text-[var(--color-templario-gold)] transition-colors">
                  {attendance.size === filteredAndSortedPlayers.length && filteredAndSortedPlayers.length > 0 ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--color-templario-gold)] mx-auto" />
                  ) : (
                    <Circle className="w-5 h-5 mx-auto" />
                  )}
                </button>
              </th>
              <th className="p-4 font-medium">Jugador</th>
              <th className="p-4 font-medium">Posición</th>
              <th className="p-4 font-medium">Jersey</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedPlayers.map((player) => {
              const isPresent = attendance.has(player.id);
              return (
                <tr 
                  key={player.id} 
                  className={`border-b border-gray-100 last:border-0 hover:bg-gray-50 cursor-pointer transition-colors ${isPresent ? 'bg-yellow-50/50' : ''}`}
                  onClick={() => toggleAttendance(player.id)}
                >
                  <td className="p-4 text-center">
                    {isPresent ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--color-templario-gold)] mx-auto" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300 mx-auto" />
                    )}
                  </td>
                  <td className="p-4 font-medium text-[var(--color-templario-black)]">
                    {player.firstName} {player.lastName}
                  </td>
                  <td className="p-4 text-gray-500">
                    <span className="px-2 py-1 bg-gray-100 rounded-md text-xs font-semibold">{player.position}</span>
                  </td>
                  <td className="p-4 text-gray-500">#{player.jerseyNumber}</td>
                </tr>
              );
            })}
            {filteredAndSortedPlayers.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-500">
                  No se encontraron jugadores.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
