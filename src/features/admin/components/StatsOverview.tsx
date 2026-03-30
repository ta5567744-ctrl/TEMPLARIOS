import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { Payment, User } from '@/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export function StatsOverview() {
  const [players, setPlayers] = useState<User[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
  }, []);

  if (isLoading) {
    return <LoadingSpinner text="Cargando estadísticas..." className="h-[400px]" />;
  }

  // Procesar datos para la gráfica de pagos
  const paymentStats = payments.reduce((acc, curr) => {
    acc[curr.status] = (acc[curr.status] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieData = [
    { name: 'Pagado', value: paymentStats['Pagado'] || 0, color: '#22c55e' }, // green-500
    { name: 'Pendiente', value: paymentStats['Pendiente'] || 0, color: '#eab308' }, // yellow-500
    { name: 'Vencido', value: paymentStats['Vencido'] || 0, color: '#ef4444' }, // red-500
  ].filter(d => d.value > 0);

  // Procesar datos para la gráfica de jugadores por categoría
  const categoryStats = players.reduce((acc, curr) => {
    const cat = curr.category || 'Sin Categoría';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const barData = Object.keys(categoryStats).map(key => ({
    name: key,
    Jugadores: categoryStats[key]
  }));

  const formatCurrency = (value: number) => `$${value.toLocaleString('es-MX')}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Gráfica de Pagos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-[var(--color-templario-black)] flex items-center gap-2 mb-6">
          <PieChartIcon className="w-6 h-6 text-[var(--color-templario-gold)]" />
          Estado Financiero Global
        </h2>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfica de Categorías */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-[var(--color-templario-black)] flex items-center gap-2 mb-6">
          <BarChart3 className="w-6 h-6 text-[var(--color-templario-gold)]" />
          Distribución por Categorías
        </h2>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{ fill: '#f9fafb' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="Jugadores" fill="var(--color-templario-gold)" radius={[4, 4, 0, 0]} maxBarSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
