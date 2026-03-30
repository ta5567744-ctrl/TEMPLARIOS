import React, { useState, useEffect } from 'react';
import { Trophy, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { User } from '@/types';
import { useAuth } from '@/features/auth/AuthContext';

export function Leaderboard() {
  const { user: currentUser } = useAuth();
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'player'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => {
        const data = doc.data() as any;
        return {
          id: doc.id,
          name: `${data.firstName} ${data.lastName}`,
          position: data.position || 'N/A',
          points: data.stats?.overall ? data.stats.overall * 100 : Math.floor(Math.random() * 5000) + 1000, // Mock points calculation
          trend: ['up', 'down', 'same'][Math.floor(Math.random() * 3)] // Mock trend
        };
      });
      
      // Sort by points descending
      usersData.sort((a, b) => b.points - a.points);
      
      setLeaderboardData(usersData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 overflow-hidden flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-[var(--color-templario-gold)]" />
          <h2 className="text-xl font-bold text-[var(--color-templario-black)]">Leaderboard</h2>
        </div>
        <span className="text-xs font-semibold px-2 py-1 bg-gray-100 text-gray-600 rounded-md">
          Puntos Fantasy
        </span>
      </div>

      <div className="flex-1 overflow-y-auto pr-2">
        <div className="space-y-3">
          {leaderboardData.map((player, index) => {
            const isCurrentUser = player.id === currentUser?.uid;
            
            return (
              <div 
                key={player.id} 
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  isCurrentUser 
                    ? 'bg-[var(--color-templario-black)] border-[var(--color-templario-black)] text-white shadow-md' 
                    : 'bg-white border-gray-100 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                    index === 0 ? 'bg-yellow-400 text-yellow-900' :
                    index === 1 ? 'bg-gray-300 text-gray-800' :
                    index === 2 ? 'bg-amber-600 text-amber-100' :
                    isCurrentUser ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <div className={`font-bold ${isCurrentUser ? 'text-white' : 'text-[var(--color-templario-black)]'}`}>
                      {player.name}
                    </div>
                    <div className={`text-xs ${isCurrentUser ? 'text-gray-400' : 'text-gray-500'}`}>
                      {player.position}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className={`font-bold ${isCurrentUser ? 'text-[var(--color-templario-gold)]' : 'text-[var(--color-templario-black)]'}`}>
                    {player.points.toLocaleString()}
                  </div>
                  <div className="w-5 flex justify-center">
                    {player.trend === 'up' && <ArrowUpRight className="w-4 h-4 text-green-500" />}
                    {player.trend === 'down' && <ArrowDownRight className="w-4 h-4 text-red-500" />}
                    {player.trend === 'same' && <Minus className="w-4 h-4 text-gray-400" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
