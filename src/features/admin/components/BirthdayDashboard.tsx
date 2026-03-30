import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Gift } from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { User } from '@/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export function BirthdayDashboard() {
  const currentMonthIndex = new Date().getMonth();
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonthIndex);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setUsers(usersData);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const birthdaysInMonth = useMemo(() => {
    return users.filter(user => {
      if (!user.birthDate) return false;
      const date = new Date(user.birthDate);
      // Ajuste por zona horaria simple para evitar desfases en el mes
      const month = parseInt(user.birthDate.split('-')[1], 10) - 1;
      return month === selectedMonth;
    }).sort((a, b) => {
      const dayA = parseInt(a.birthDate!.split('-')[2], 10);
      const dayB = parseInt(b.birthDate!.split('-')[2], 10);
      return dayA - dayB;
    });
  }, [selectedMonth, users]);

  if (isLoading) {
    return <LoadingSpinner text="Cargando cumpleaños..." className="h-[400px]" />;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-templario-black)] flex items-center gap-2">
            <Gift className="w-6 h-6 text-[var(--color-templario-gold)]" />
            Dashboard de Cumpleaños
          </h2>
          <p className="text-sm text-gray-500">Visualiza los cumpleaños del staff y jugadores por mes</p>
        </div>
        
        <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
          <Calendar className="w-5 h-5 text-gray-500 ml-2" />
          <select 
            className="bg-transparent border-none focus:ring-0 text-sm font-medium text-gray-700 py-2 pr-8 cursor-pointer outline-none"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
            {MONTHS.map((month, index) => (
              <option key={month} value={index}>{month}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {birthdaysInMonth.length > 0 ? (
          birthdaysInMonth.map(user => {
            const day = parseInt(user.birthDate!.split('-')[2], 10);
            return (
              <div key={user.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50 hover:border-[var(--color-templario-gold)] transition-colors">
                <div className="w-14 h-14 rounded-full bg-[var(--color-templario-black)] text-[var(--color-templario-gold)] flex flex-col items-center justify-center font-bold leading-tight shrink-0 shadow-sm">
                  <span className="text-lg">{day}</span>
                  <span className="text-[10px] uppercase">{MONTHS[selectedMonth].substring(0, 3)}</span>
                </div>
                <div>
                  <h3 className="font-bold text-[var(--color-templario-black)]">{user.firstName} {user.lastName}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      user.role === 'coach' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-200 text-gray-700'
                    }`}>
                      {user.role === 'player' ? `Jugador ${user.category || ''}` : user.role}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center text-gray-500 border-2 border-dashed border-gray-200 rounded-xl">
            No hay cumpleaños registrados para este mes.
          </div>
        )}
      </div>
    </div>
  );
}
