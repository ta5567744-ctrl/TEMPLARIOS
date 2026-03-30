import React, { useState, useEffect } from 'react';
import { DollarSign, AlertCircle, CheckCircle2, Clock, Plus } from 'lucide-react';
import { collection, onSnapshot, query, where, doc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { Payment, User } from '@/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';

export function BillingPanel() {
  const [players, setPlayers] = useState<User[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  
  const [isCreating, setIsCreating] = useState(false);
  const [newPayment, setNewPayment] = useState<Partial<Payment>>({
    amount: 0,
    concept: '',
    dueDate: new Date().toISOString().split('T')[0],
    status: 'Pendiente'
  });

  useEffect(() => {
    let usersLoaded = false;
    let paymentsLoaded = false;

    const checkLoading = () => {
      if (usersLoaded && paymentsLoaded) {
        setIsLoading(false);
      }
    };

    const qUsers = query(collection(db, 'users'), where('role', '==', 'player'));
    const unsubscribeUsers = onSnapshot(qUsers, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setPlayers(usersData);
      if (usersData.length > 0 && !selectedPlayerId) {
        setSelectedPlayerId(usersData[0].id);
      }
      usersLoaded = true;
      checkLoading();
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
      usersLoaded = true;
      checkLoading();
    });

    const unsubscribePayments = onSnapshot(collection(db, 'payments'), (snapshot) => {
      const paymentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment));
      setPayments(paymentsData);
      paymentsLoaded = true;
      checkLoading();
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'payments');
      paymentsLoaded = true;
      checkLoading();
    });

    return () => {
      unsubscribeUsers();
      unsubscribePayments();
    };
  }, [selectedPlayerId]);

  const playerPayments = payments.filter(p => p.playerId === selectedPlayerId);
  const selectedPlayer = players.find(p => p.id === selectedPlayerId);

  const totalDebt = playerPayments
    .filter(p => p.status === 'Pendiente' || p.status === 'Vencido')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayerId || !newPayment.amount || !newPayment.concept || !newPayment.dueDate) {
      toast.error('Completa todos los campos requeridos.');
      return;
    }

    try {
      const paymentId = `pay_${new Date().getTime()}`;
      const paymentRef = doc(db, 'payments', paymentId);
      
      await setDoc(paymentRef, {
        id: paymentId,
        playerId: selectedPlayerId,
        ...newPayment,
        createdAt: new Date().toISOString()
      });
      
      toast.success('Cargo registrado exitosamente.');
      setIsCreating(false);
      setNewPayment({
        amount: 0,
        concept: '',
        dueDate: new Date().toISOString().split('T')[0],
        status: 'Pendiente'
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'payments');
    }
  };

  const handleMarkAsPaid = async (paymentId: string) => {
    if (window.confirm('¿Confirmar que este cargo ha sido pagado?')) {
      try {
        const paymentRef = doc(db, 'payments', paymentId);
        await updateDoc(paymentRef, {
          status: 'Pagado',
          paidDate: new Date().toISOString()
        });
        toast.success('Pago registrado correctamente.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `payments/${paymentId}`);
      }
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pagado': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'Pendiente': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'Vencido': return <AlertCircle className="w-5 h-5 text-red-500" />;
      default: return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pagado': return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-md text-xs font-bold">Pagado</span>;
      case 'Pendiente': return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-md text-xs font-bold">Pendiente</span>;
      case 'Vencido': return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md text-xs font-bold">Vencido</span>;
      default: return null;
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Cargando estado de cuenta..." className="h-[600px]" />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Lista de Jugadores */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-1 flex flex-col h-[600px]">
        <h2 className="text-xl font-bold text-[var(--color-templario-black)] flex items-center gap-2 mb-4">
          <DollarSign className="w-6 h-6 text-[var(--color-templario-gold)]" />
          Directorio
        </h2>
        <div className="flex-1 overflow-y-auto pr-2 space-y-2">
          {players.map(player => {
            const hasDebt = payments.some(p => p.playerId === player.id && (p.status === 'Pendiente' || p.status === 'Vencido'));
            return (
              <button
                key={player.id}
                onClick={() => setSelectedPlayerId(player.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all flex items-center justify-between ${
                  selectedPlayerId === player.id 
                    ? 'border-[var(--color-templario-gold)] bg-yellow-50/30 shadow-sm' 
                    : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div>
                  <div className="font-bold text-[var(--color-templario-black)]">{player.firstName} {player.lastName}</div>
                  <div className="text-xs text-gray-500">{player.category}</div>
                </div>
                {hasDebt && <div className="w-2 h-2 rounded-full bg-red-500"></div>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Estado de Cuenta */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2 flex flex-col h-[600px]">
        {selectedPlayer ? (
          <>
            <div className="flex justify-between items-start mb-6 pb-6 border-b border-gray-100">
              <div>
                <h2 className="text-2xl font-bold text-[var(--color-templario-black)]">Estado de Cuenta</h2>
                <p className="text-gray-500">{selectedPlayer.firstName} {selectedPlayer.lastName} • {selectedPlayer.category}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-right">
                  <p className="text-sm text-gray-500 mb-1">Deuda Total</p>
                  <p className={`text-3xl font-bold ${totalDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    ${totalDebt.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <Button size="sm" onClick={() => setIsCreating(!isCreating)} className="flex items-center gap-1">
                  {isCreating ? 'Cancelar' : <><Plus className="w-4 h-4" /> Nuevo Cargo</>}
                </Button>
              </div>
            </div>

            {isCreating && (
              <form onSubmit={handleCreatePayment} className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Concepto *</label>
                  <input 
                    type="text" 
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
                    value={newPayment.concept}
                    onChange={e => setNewPayment({...newPayment, concept: e.target.value})}
                    placeholder="Ej: Mensualidad Mayo"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Monto ($) *</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    step="0.01"
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
                    value={newPayment.amount || ''}
                    onChange={e => setNewPayment({...newPayment, amount: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vencimiento *</label>
                  <input 
                    type="date" 
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
                    value={newPayment.dueDate}
                    onChange={e => setNewPayment({...newPayment, dueDate: e.target.value})}
                  />
                </div>
                <div className="md:col-span-3 flex justify-end">
                  <Button type="submit">Registrar Cargo</Button>
                </div>
              </form>
            )}

            <div className="flex-1 overflow-y-auto">
              {playerPayments.length > 0 ? (
                <div className="space-y-4">
                  {playerPayments.map(payment => (
                    <div key={payment.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50 gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm">
                          {getStatusIcon(payment.status)}
                        </div>
                        <div>
                          <h4 className="font-bold text-[var(--color-templario-black)]">{payment.concept}</h4>
                          <p className="text-xs text-gray-500">Vencimiento: {new Date(payment.dueDate).toLocaleDateString()}</p>
                          {payment.paidDate && (
                            <p className="text-xs text-green-600 mt-0.5">Pagado el: {new Date(payment.paidDate).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2">
                        <span className="font-bold text-lg">${payment.amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(payment.status)}
                          {payment.status !== 'Pagado' && (
                            <Button size="sm" variant="outline" onClick={() => handleMarkAsPaid(payment.id)}>
                              Marcar Pagado
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <DollarSign className="w-12 h-12 mb-2 opacity-20" />
                  <p>No hay registros de pago para este jugador.</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400">
            Selecciona un jugador para ver su estado de cuenta.
          </div>
        )}
      </div>
    </div>
  );
}
