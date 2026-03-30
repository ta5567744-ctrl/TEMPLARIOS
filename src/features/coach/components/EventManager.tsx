import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Calendar, Plus, Trash2 } from 'lucide-react';
import { collection, onSnapshot, doc, setDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { TeamEvent } from '@/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { toast } from 'sonner';

export function EventManager() {
  const [events, setEvents] = useState<TeamEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<TeamEvent>>({
    title: '',
    eventType: 'Entrenamiento',
    eventDate: new Date().toISOString().split('T')[0],
    location: '',
    opponent: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('eventDate', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TeamEvent));
      setEvents(eventsData);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'events');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.eventDate || !newEvent.eventType) {
      toast.error('Por favor, completa los campos requeridos.');
      return;
    }

    try {
      const eventId = `evt_${new Date().getTime()}`;
      const eventRef = doc(db, 'events', eventId);
      
      await setDoc(eventRef, {
        id: eventId,
        ...newEvent,
        createdAt: new Date().toISOString()
      });
      
      toast.success('Evento creado exitosamente.');
      setIsCreating(false);
      setNewEvent({
        title: '',
        eventType: 'Entrenamiento',
        eventDate: new Date().toISOString().split('T')[0],
        location: '',
        opponent: ''
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'events');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este evento?')) {
      try {
        await deleteDoc(doc(db, 'events', id));
        toast.success('Evento eliminado.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
      }
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Cargando eventos..." className="h-[400px]" />;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-templario-black)] flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[var(--color-templario-gold)]" />
            Gestión de Eventos
          </h2>
          <p className="text-sm text-gray-500">Crea y administra entrenamientos, partidos y torneos</p>
        </div>
        <Button onClick={() => setIsCreating(!isCreating)} className="flex items-center gap-2">
          {isCreating ? 'Cancelar' : <><Plus className="w-4 h-4" /> Nuevo Evento</>}
        </Button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreateEvent} className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Título del Evento *</label>
            <input 
              type="text" 
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
              value={newEvent.title}
              onChange={e => setNewEvent({...newEvent, title: e.target.value})}
              placeholder="Ej: Entrenamiento de Velocidad"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Evento *</label>
            <select 
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
              value={newEvent.eventType}
              onChange={e => setNewEvent({...newEvent, eventType: e.target.value as any})}
            >
              <option value="Entrenamiento">Entrenamiento</option>
              <option value="Partido">Partido</option>
              <option value="Torneo">Torneo</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha *</label>
            <input 
              type="date" 
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
              value={newEvent.eventDate}
              onChange={e => setNewEvent({...newEvent, eventDate: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
            <input 
              type="text" 
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
              value={newEvent.location}
              onChange={e => setNewEvent({...newEvent, location: e.target.value})}
              placeholder="Ej: Campo 1"
            />
          </div>
          {newEvent.eventType === 'Partido' && (
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Oponente</label>
              <input 
                type="text" 
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
                value={newEvent.opponent}
                onChange={e => setNewEvent({...newEvent, opponent: e.target.value})}
                placeholder="Ej: Águilas Blancas"
              />
            </div>
          )}
          <div className="md:col-span-2 flex justify-end mt-2">
            <Button type="submit">Guardar Evento</Button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
              <th className="p-4 font-medium">Fecha</th>
              <th className="p-4 font-medium">Título</th>
              <th className="p-4 font-medium">Tipo</th>
              <th className="p-4 font-medium">Ubicación</th>
              <th className="p-4 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {events.length > 0 ? events.map((event) => (
              <tr key={event.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                <td className="p-4 font-medium text-[var(--color-templario-black)]">
                  {new Date(event.eventDate).toLocaleDateString()}
                </td>
                <td className="p-4">
                  <div className="font-medium text-gray-900">{event.title}</div>
                  {event.opponent && <div className="text-xs text-gray-500">vs {event.opponent}</div>}
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-md text-xs font-semibold ${
                    event.eventType === 'Partido' ? 'bg-orange-100 text-orange-700' :
                    event.eventType === 'Torneo' ? 'bg-purple-100 text-purple-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {event.eventType}
                  </span>
                </td>
                <td className="p-4 text-gray-500">{event.location || 'N/A'}</td>
                <td className="p-4 text-right">
                  <Button variant="outline" size="sm" onClick={() => handleDeleteEvent(event.id)} className="text-red-600 border-red-200 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">
                  No hay eventos registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
