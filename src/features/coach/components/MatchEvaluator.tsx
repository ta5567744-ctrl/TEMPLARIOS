import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Trophy, Target, ShieldAlert, Activity } from 'lucide-react';
import { collection, onSnapshot, query, where, doc, setDoc, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { User, TeamEvent } from '@/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { toast } from 'sonner';

export function MatchEvaluator() {
  const [players, setPlayers] = useState<User[]>([]);
  const [events, setEvents] = useState<TeamEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const qPlayers = query(collection(db, 'users'), where('role', '==', 'player'));
    const unsubscribePlayers = onSnapshot(qPlayers, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setPlayers(usersData);
      if (usersData.length > 0 && !selectedPlayer) {
        setSelectedPlayer(usersData[0].id);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    const qEvents = query(collection(db, 'events'), where('eventType', 'in', ['Partido', 'Torneo']), orderBy('eventDate', 'desc'));
    const unsubscribeEvents = onSnapshot(qEvents, (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TeamEvent));
      setEvents(eventsData);
      if (eventsData.length > 0 && !selectedEvent) {
        setSelectedEvent(eventsData[0].id);
      }
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'events');
      setIsLoading(false);
    });

    return () => {
      unsubscribePlayers();
      unsubscribeEvents();
    };
  }, [selectedPlayer, selectedEvent]);

  const [stats, setStats] = useState({
    passingTds: 0,
    receptions: 0,
    flagsPulled: 0,
    sacks: 0,
    interceptions: 0,
  });

  const handleStatChange = (stat: keyof typeof stats, increment: number) => {
    setStats(prev => ({
      ...prev,
      [stat]: Math.max(0, prev[stat] + increment)
    }));
  };

  const saveEvaluation = async () => {
    if (!selectedPlayer) {
      toast.error('Selecciona un jugador primero.');
      return;
    }
    
    try {
      const evalId = `${selectedEvent}_${selectedPlayer}`;
      const evalRef = doc(db, 'matchEvaluations', evalId);
      
      await setDoc(evalRef, {
        id: evalId,
        playerId: selectedPlayer,
        eventId: selectedEvent,
        date: new Date().toISOString().split('T')[0],
        stats: stats,
        createdAt: new Date().toISOString()
      });
      
      toast.success('Evaluación de partido guardada exitosamente.');
      
      // Reset stats
      setStats({
        passingTds: 0,
        receptions: 0,
        flagsPulled: 0,
        sacks: 0,
        interceptions: 0,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `matchEvaluations`);
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Cargando jugadores..." className="h-[400px]" />;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[var(--color-templario-black)]">Evaluación de Partido</h2>
        <p className="text-sm text-gray-500">Registra estadísticas individuales durante el juego</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Evento</label>
          <select 
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-templario-gold)] bg-white"
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
          >
            {events.length === 0 && <option value="">No hay eventos disponibles</option>}
            {events.map(ev => (
              <option key={ev.id} value={ev.id}>{ev.title} ({new Date(ev.eventDate).toLocaleDateString()})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Jugador</label>
          <select 
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-templario-gold)] bg-white"
            value={selectedPlayer}
            onChange={(e) => setSelectedPlayer(e.target.value)}
          >
            {players.map(p => (
              <option key={p.id} value={p.id}>#{p.jerseyNumber} - {p.firstName} {p.lastName} ({p.position})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCounter 
          label="Pases a TD" 
          value={stats.passingTds} 
          onChange={(inc) => handleStatChange('passingTds', inc)} 
          icon={<Trophy className="w-5 h-5 text-yellow-500" />}
        />
        <StatCounter 
          label="Recepciones" 
          value={stats.receptions} 
          onChange={(inc) => handleStatChange('receptions', inc)} 
          icon={<Target className="w-5 h-5 text-blue-500" />}
        />
        <StatCounter 
          label="Banderas Retiradas" 
          value={stats.flagsPulled} 
          onChange={(inc) => handleStatChange('flagsPulled', inc)} 
          icon={<Activity className="w-5 h-5 text-green-500" />}
        />
        <StatCounter 
          label="Capturas (Sacks)" 
          value={stats.sacks} 
          onChange={(inc) => handleStatChange('sacks', inc)} 
          icon={<ShieldAlert className="w-5 h-5 text-red-500" />}
        />
        <StatCounter 
          label="Intercepciones" 
          value={stats.interceptions} 
          onChange={(inc) => handleStatChange('interceptions', inc)} 
          icon={<ShieldAlert className="w-5 h-5 text-purple-500" />}
        />
      </div>

      <div className="flex justify-end">
        <Button onClick={saveEvaluation}>Guardar Estadísticas</Button>
      </div>
    </div>
  );
}

function StatCounter({ label, value, onChange, icon }: { label: string, value: number, onChange: (inc: number) => void, icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl bg-gray-50">
      <div className="flex items-center gap-3">
        {icon}
        <span className="font-medium text-gray-700">{label}</span>
      </div>
      <div className="flex items-center gap-3">
        <button 
          onClick={() => onChange(-1)}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 font-bold"
        >-</button>
        <span className="w-6 text-center font-bold text-lg">{value}</span>
        <button 
          onClick={() => onChange(1)}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-[var(--color-templario-gold)] hover:bg-[var(--color-templario-gold-dark)] text-black font-bold"
        >+</button>
      </div>
    </div>
  );
}
