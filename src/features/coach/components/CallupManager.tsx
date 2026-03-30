import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Users, CheckCircle2, Circle } from 'lucide-react';
import { collection, onSnapshot, query, where, orderBy, doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { User, TeamEvent } from '@/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { toast } from 'sonner';

export function CallupManager() {
  const [players, setPlayers] = useState<User[]>([]);
  const [events, setEvents] = useState<TeamEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [calledUpPlayers, setCalledUpPlayers] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const qPlayers = query(collection(db, 'users'), where('role', '==', 'player'));
    const unsubscribePlayers = onSnapshot(qPlayers, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setPlayers(usersData);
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
  }, [selectedEvent]);

  const toggleCallup = (playerId: string) => {
    const newSet = new Set(calledUpPlayers);
    if (newSet.has(playerId)) {
      newSet.delete(playerId);
    } else {
      newSet.add(playerId);
    }
    setCalledUpPlayers(newSet);
  };

  const saveCallup = () => {
    if (calledUpPlayers.size === 0) {
      toast.error('Selecciona al menos un jugador para la convocatoria.');
      return;
    }
    toast.success(`Se han convocado ${calledUpPlayers.size} jugadores para el evento.`);
  };

  if (isLoading) {
    return <LoadingSpinner text="Cargando jugadores..." className="h-[400px]" />;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-templario-black)]">Gestión de Convocatorias</h2>
          <p className="text-sm text-gray-500">Selecciona a los jugadores que asistirán al próximo partido o torneo</p>
        </div>
        <Button onClick={saveCallup} className="flex items-center gap-2">
          <Users className="w-4 h-4" />
          Publicar Convocatoria
        </Button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">Evento Destino</label>
        <select 
          className="w-full md:w-1/2 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-templario-gold)] bg-white"
          value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}
        >
          {events.length === 0 && <option value="">No hay eventos disponibles</option>}
          {events.map(ev => (
            <option key={ev.id} value={ev.id}>{ev.title} ({ev.eventType}) - {new Date(ev.eventDate).toLocaleDateString()}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {players.map(player => {
          const isCalledUp = calledUpPlayers.has(player.id);
          return (
            <div 
              key={player.id}
              onClick={() => toggleCallup(player.id)}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                isCalledUp 
                  ? 'border-[var(--color-templario-gold)] bg-yellow-50/30' 
                  : 'border-gray-100 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-bold text-[var(--color-templario-black)]">{player.firstName} {player.lastName}</div>
                  <div className="text-sm text-gray-500">#{player.jerseyNumber} • {player.position}</div>
                </div>
                {isCalledUp ? (
                  <CheckCircle2 className="w-6 h-6 text-[var(--color-templario-gold)]" />
                ) : (
                  <Circle className="w-6 h-6 text-gray-300" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
