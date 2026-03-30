import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, AlertTriangle, PlayCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { GoogleGenAI, Type } from '@google/genai';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { toast } from 'sonner';

interface FeedbackItem {
  id: string;
  type: 'improvement' | 'strength';
  title: string;
  description: string;
  actionText?: string;
}

export function ActionableFeedback() {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const generateFeedback = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      // Fetch recent physical evaluations
      const physQuery = query(
        collection(db, 'physicalEvaluations'),
        where('playerId', '==', user.id),
        orderBy('createdAt', 'desc'),
        limit(2)
      );
      const physSnapshot = await getDocs(physQuery);
      const physData = physSnapshot.docs.map(doc => doc.data());

      // Fetch recent match evaluations
      const matchQuery = query(
        collection(db, 'matchEvaluations'),
        where('playerId', '==', user.id),
        orderBy('createdAt', 'desc'),
        limit(3)
      );
      const matchSnapshot = await getDocs(matchQuery);
      const matchData = matchSnapshot.docs.map(doc => doc.data());

      const promptData = {
        playerProfile: {
          name: `${user.firstName} ${user.lastName}`,
          position: user.position,
          category: user.category,
        },
        recentPhysicalEvaluations: physData,
        recentMatchEvaluations: matchData,
      };

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Eres un coach experto de Flag Football. Analiza los siguientes datos del jugador y genera 2 o 3 recomendaciones accionables (feedback). Identifica fortalezas ('strength') y áreas de mejora ('improvement'). Sé conciso, motivador y específico al deporte. Si no hay datos suficientes, dale consejos generales de mejora para su posición.
        Datos del jugador: ${JSON.stringify(promptData)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: "Un ID único corto" },
                type: { type: Type.STRING, description: "Debe ser 'improvement' o 'strength'" },
                title: { type: Type.STRING, description: "Título corto del feedback" },
                description: { type: Type.STRING, description: "Descripción detallada y accionable" },
                actionText: { type: Type.STRING, description: "Texto corto para un botón de acción sugerida (ej. 'Ver video', 'Agendar práctica'). Opcional." }
              },
              required: ["id", "type", "title", "description"]
            }
          }
        }
      });

      const jsonText = response.text;
      if (jsonText) {
        setFeedback(JSON.parse(jsonText));
      }
    } catch (error) {
      console.error("Error generating feedback:", error);
      toast.error("No se pudo generar el feedback con IA en este momento.");
      // Fallback to mock data if it fails
      setFeedback([
        {
          id: '1',
          type: 'improvement',
          title: 'Mejora tu aceleración',
          description: 'Tus tiempos en las 40 yardas indican que necesitas trabajar en tu salida explosiva. Enfócate en la técnica de los primeros 3 pasos.',
          actionText: 'Ver rutina de explosividad'
        },
        {
          id: '2',
          type: 'strength',
          title: 'Excelente lectura de juego',
          description: 'Tus intercepciones en los últimos partidos muestran una gran anticipación. Sigue confiando en tus instintos.',
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    generateFeedback();
  }, [user]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full flex flex-col items-center justify-center min-h-[300px]">
        <LoadingSpinner size={32} text="Coach AI analizando tu rendimiento..." />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <h2 className="text-xl font-bold text-[var(--color-templario-black)]">Coach AI Feedback</h2>
        </div>
        <Button variant="ghost" size="sm" onClick={generateFeedback} className="text-gray-500 hover:text-purple-600">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto pr-2">
        {feedback.length > 0 ? feedback.map((item) => (
          <div 
            key={item.id} 
            className={`p-4 rounded-xl border ${
              item.type === 'improvement' 
                ? 'bg-orange-50 border-orange-100' 
                : 'bg-green-50 border-green-100'
            }`}
          >
            <div className="flex items-start gap-3">
              {item.type === 'improvement' ? (
                <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              ) : (
                <TrendingUp className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
              )}
              <div>
                <h3 className={`font-bold mb-1 ${
                  item.type === 'improvement' ? 'text-orange-800' : 'text-green-800'
                }`}>
                  {item.title}
                </h3>
                <p className={`text-sm mb-3 ${
                  item.type === 'improvement' ? 'text-orange-700' : 'text-green-700'
                }`}>
                  {item.description}
                </p>
                
                {item.actionText && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className={`flex items-center gap-2 bg-white ${
                      item.type === 'improvement' ? 'border-orange-200 text-orange-700 hover:bg-orange-100' : ''
                    }`}
                  >
                    <PlayCircle className="w-4 h-4" />
                    {item.actionText}
                  </Button>
                )}
              </div>
            </div>
          </div>
        )) : (
          <div className="text-center text-gray-500 py-8">
            No hay suficiente información para generar feedback aún.
          </div>
        )}
      </div>

      <div className="mt-6 pt-6 border-t border-gray-100 shrink-0">
        <p className="text-xs text-gray-400 text-center flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3" />
          Recomendaciones generadas por Google Gemini AI basadas en tu rendimiento.
        </p>
      </div>
    </div>
  );
}
