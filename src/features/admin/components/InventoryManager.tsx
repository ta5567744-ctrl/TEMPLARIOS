import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Download, Shirt } from 'lucide-react';
import { collection, onSnapshot, doc, updateDoc, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { User } from '@/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { toast } from 'sonner';

export function InventoryManager() {
  const [players, setPlayers] = useState<User[]>([]);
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

  const handleSizeChange = async (id: string, field: string, value: string) => {
    // Optimistic update
    setPlayers(players.map(p => p.id === id ? { ...p, [field]: value } : p));
    
    try {
      const userRef = doc(db, 'users', id);
      await updateDoc(userRef, { [field]: value });
      toast.success('Dato actualizado correctamente.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${id}`);
      // Revert optimistic update on error would be ideal here, but keeping it simple
    }
  };

  const downloadCSV = () => {
    if (players.length === 0) {
      toast.error('No hay datos para descargar.');
      return;
    }

    const headers = ['Nombre', 'Apellido', 'Categoría', 'Jersey', 'Lycra', 'Tenis', 'Última Entrega'];
    const rows = players.map(p => [
      p.firstName,
      p.lastName,
      p.category || 'N/A',
      p.sizeJersey || 'N/A',
      p.sizeLycra || 'N/A',
      p.sizeShoes || 'N/A',
      p.lastUniformDate || 'Pendiente'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `inventario_templarios_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Reporte descargado exitosamente.');
  };

  if (isLoading) {
    return <LoadingSpinner text="Cargando inventario..." className="h-[400px]" />;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-templario-black)] flex items-center gap-2">
            <Shirt className="w-6 h-6 text-[var(--color-templario-gold)]" />
            Gestión de Inventario y Tallas
          </h2>
          <p className="text-sm text-gray-500">Control de uniformes y equipamiento por jugador</p>
        </div>
        <Button onClick={downloadCSV} className="flex items-center gap-2">
          <Download className="w-4 h-4" />
          Descargar Reporte (CSV)
        </Button>
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
              <th className="p-4 font-medium">Jugador</th>
              <th className="p-4 font-medium">Categoría</th>
              <th className="p-4 font-medium">Talla Jersey</th>
              <th className="p-4 font-medium">Talla Lycra</th>
              <th className="p-4 font-medium">Talla Tenis</th>
              <th className="p-4 font-medium">Última Entrega</th>
            </tr>
          </thead>
          <tbody>
            {players.map((player) => (
              <tr key={player.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                <td className="p-4 font-medium text-[var(--color-templario-black)]">
                  {player.firstName} {player.lastName}
                </td>
                <td className="p-4 text-gray-500">
                  <span className="px-2 py-1 bg-gray-100 rounded-md text-xs font-semibold">{player.category}</span>
                </td>
                <td className="p-4">
                  <select 
                    className="w-full p-2 border border-gray-200 rounded bg-white text-sm focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
                    value={player.sizeJersey || ''}
                    onChange={(e) => handleSizeChange(player.id, 'sizeJersey', e.target.value)}
                  >
                    <option value="">Seleccionar</option>
                    <option value="YS">YS</option>
                    <option value="YM">YM</option>
                    <option value="YL">YL</option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                  </select>
                </td>
                <td className="p-4">
                  <select 
                    className="w-full p-2 border border-gray-200 rounded bg-white text-sm focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
                    value={player.sizeLycra || ''}
                    onChange={(e) => handleSizeChange(player.id, 'sizeLycra', e.target.value)}
                  >
                    <option value="">Seleccionar</option>
                    <option value="YS">YS</option>
                    <option value="YM">YM</option>
                    <option value="YL">YL</option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                  </select>
                </td>
                <td className="p-4">
                  <input 
                    type="text" 
                    className="w-20 p-2 border border-gray-200 rounded bg-white text-sm focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
                    placeholder="Ej: 28"
                    value={player.sizeShoes || ''}
                    onChange={(e) => handleSizeChange(player.id, 'sizeShoes', e.target.value)}
                  />
                </td>
                <td className="p-4">
                  <input 
                    type="date" 
                    className="w-full p-2 border border-gray-200 rounded bg-white text-sm focus:ring-2 focus:ring-[var(--color-templario-gold)] outline-none"
                    value={player.lastUniformDate || ''}
                    onChange={(e) => handleSizeChange(player.id, 'lastUniformDate', e.target.value)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
