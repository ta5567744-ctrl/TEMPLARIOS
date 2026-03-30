import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Printer, ScanLine, FileText, CheckCircle2, X } from 'lucide-react';
import { toast } from 'sonner';
import { GoogleGenAI, Type } from '@google/genai';
import { collection, onSnapshot, query, where, doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { User } from '@/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/features/auth/AuthContext';

export function PhysicalEvaluations() {
  const [players, setPlayers] = useState<User[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedResults, setScannedResults] = useState<any[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { user } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'player'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setPlayers(usersData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    return () => unsubscribe();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          const base64 = base64String.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType: file.type,
            }
          },
          "Extrae los resultados de la evaluación física de esta imagen. Devuelve un array de objetos, cada uno representando a un jugador. Si un valor no está presente o es ilegible, omítelo o pon 0."
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                playerName: { type: Type.STRING, description: "Nombre del jugador" },
                jerseyNumber: { type: Type.NUMBER, description: "Número de jersey" },
                dash40yd: { type: Type.NUMBER, description: "Tiempo en 40 yardas (segundos)" },
                broadJump: { type: Type.NUMBER, description: "Salto de longitud (metros)" },
                verticalJump: { type: Type.NUMBER, description: "Salto vertical (cm)" },
                shuttle: { type: Type.NUMBER, description: "Prueba de agilidad shuttle (segundos)" },
                benchPress: { type: Type.NUMBER, description: "Repeticiones en press de banca" },
              },
              required: ["playerName"]
            }
          }
        }
      });

      const jsonText = response.text;
      if (jsonText) {
        const parsed = JSON.parse(jsonText);
        
        const matchedResults = parsed.map((result: any, index: number) => {
          const matchedPlayer = players.find(p => 
            (result.jerseyNumber && p.jerseyNumber === result.jerseyNumber) ||
            (result.playerName && `${p.firstName} ${p.lastName}`.toLowerCase().includes(result.playerName.toLowerCase()))
          );
          
          return {
            ...result,
            id: `scan_${index}`,
            matchedPlayerId: matchedPlayer?.id || '',
          };
        });
        
        setScannedResults(matchedResults);
        toast.success('Documento analizado correctamente');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error al analizar el documento. Asegúrate de que la imagen sea clara.');
    } finally {
      setIsScanning(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleResultChange = (id: string, field: string, value: string | number) => {
    if (!scannedResults) return;
    setScannedResults(scannedResults.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleSaveEvaluations = async () => {
    if (!scannedResults) return;

    const validResults = scannedResults.filter(r => r.matchedPlayerId);
    
    if (validResults.length === 0) {
      toast.error('No hay jugadores válidos seleccionados para guardar.');
      return;
    }

    try {
      const batchPromises = validResults.map(async (result) => {
        const evalId = `phys_${new Date().getTime()}_${result.matchedPlayerId}`;
        const evalRef = doc(db, 'physicalEvaluations', evalId);
        
        return setDoc(evalRef, {
          id: evalId,
          playerId: result.matchedPlayerId,
          date: new Date().toISOString().split('T')[0],
          evaluatorId: user?.id || 'unknown',
          metrics: {
            dash40yd: Number(result.dash40yd) || 0,
            broadJump: Number(result.broadJump) || 0,
            verticalJump: Number(result.verticalJump) || 0,
            shuttle: Number(result.shuttle) || 0,
            benchPress: Number(result.benchPress) || 0,
          },
          createdAt: new Date().toISOString()
        });
      });
      
      await Promise.all(batchPromises);
      toast.success(`Se guardaron ${validResults.length} evaluaciones exitosamente.`);
      setScannedResults(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'physicalEvaluations');
    }
  };

  if (isScanning) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 flex flex-col items-center justify-center min-h-[400px]">
        <LoadingSpinner size={48} text="Analizando documento con Gemini AI..." />
        <p className="text-sm text-gray-500 mt-4 text-center max-w-md">
          La inteligencia artificial está extrayendo los datos de la imagen y asociándolos con los jugadores del equipo. Esto puede tomar unos segundos.
        </p>
      </div>
    );
  }

  if (scannedResults) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-[var(--color-templario-black)]">Resultados del Escaneo</h2>
            <p className="text-sm text-gray-500">Verifica y corrige los datos extraídos antes de guardar</p>
          </div>
          <Button variant="outline" onClick={() => setScannedResults(null)} className="flex items-center gap-2">
            <X className="w-4 h-4" />
            Cancelar
          </Button>
        </div>

        <div className="overflow-x-auto border border-gray-200 rounded-lg mb-6">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
                <th className="p-3 font-medium">Jugador Extraído</th>
                <th className="p-3 font-medium">Jugador Asociado</th>
                <th className="p-3 font-medium text-center">40yd (s)</th>
                <th className="p-3 font-medium text-center">Salto Long. (m)</th>
                <th className="p-3 font-medium text-center">Salto Vert. (cm)</th>
                <th className="p-3 font-medium text-center">Shuttle (s)</th>
                <th className="p-3 font-medium text-center">Bench Press</th>
              </tr>
            </thead>
            <tbody>
              {scannedResults.map((result) => (
                <tr key={result.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="p-3 text-sm">
                    <div className="font-medium text-gray-900">{result.playerName || 'Desconocido'}</div>
                    <div className="text-xs text-gray-500">Jersey: {result.jerseyNumber || 'N/A'}</div>
                  </td>
                  <td className="p-3">
                    <select 
                      className={`w-full p-2 border rounded text-sm outline-none focus:ring-2 focus:ring-[var(--color-templario-gold)] ${!result.matchedPlayerId ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'}`}
                      value={result.matchedPlayerId}
                      onChange={(e) => handleResultChange(result.id, 'matchedPlayerId', e.target.value)}
                    >
                      <option value="">-- Seleccionar Jugador --</option>
                      {players.map(p => (
                        <option key={p.id} value={p.id}>#{p.jerseyNumber} - {p.firstName} {p.lastName}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <input type="number" step="0.01" className="w-20 p-2 border border-gray-200 rounded text-center text-sm" value={result.dash40yd || ''} onChange={(e) => handleResultChange(result.id, 'dash40yd', e.target.value)} />
                  </td>
                  <td className="p-3">
                    <input type="number" step="0.01" className="w-20 p-2 border border-gray-200 rounded text-center text-sm" value={result.broadJump || ''} onChange={(e) => handleResultChange(result.id, 'broadJump', e.target.value)} />
                  </td>
                  <td className="p-3">
                    <input type="number" step="0.1" className="w-20 p-2 border border-gray-200 rounded text-center text-sm" value={result.verticalJump || ''} onChange={(e) => handleResultChange(result.id, 'verticalJump', e.target.value)} />
                  </td>
                  <td className="p-3">
                    <input type="number" step="0.01" className="w-20 p-2 border border-gray-200 rounded text-center text-sm" value={result.shuttle || ''} onChange={(e) => handleResultChange(result.id, 'shuttle', e.target.value)} />
                  </td>
                  <td className="p-3">
                    <input type="number" className="w-20 p-2 border border-gray-200 rounded text-center text-sm" value={result.benchPress || ''} onChange={(e) => handleResultChange(result.id, 'benchPress', e.target.value)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSaveEvaluations} className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Guardar Evaluaciones
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[var(--color-templario-black)]">Evaluaciones Físicas</h2>
        <p className="text-sm text-gray-500">Imprime formatos en blanco o escanea resultados físicos</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tarjeta de Impresión */}
        <div className="border border-gray-200 rounded-xl p-6 flex flex-col items-center text-center hover:border-[var(--color-templario-gold)] transition-colors">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
            <Printer className="w-8 h-8 text-gray-600" />
          </div>
          <h3 className="text-lg font-bold mb-2">Imprimir Formato</h3>
          <p className="text-sm text-gray-500 mb-6">
            Genera un PDF con la lista de jugadores y columnas en blanco para anotar tiempos de 40yd, agilidad y fuerza en campo.
          </p>
          <Button onClick={handlePrint} variant="outline" className="w-full flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Generar PDF para Imprimir
          </Button>
        </div>

        {/* Tarjeta de Escaneo (IA) */}
        <div className="border border-gray-200 rounded-xl p-6 flex flex-col items-center text-center hover:border-[var(--color-templario-gold)] transition-colors relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-[var(--color-templario-gold)] text-black text-xs font-bold px-3 py-1 rounded-bl-lg">
            IA Powered
          </div>
          <div className="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center mb-4">
            <ScanLine className="w-8 h-8 text-[var(--color-templario-gold-dark)]" />
          </div>
          <h3 className="text-lg font-bold mb-2">Escanear Resultados</h3>
          <p className="text-sm text-gray-500 mb-6">
            Toma una foto del formato físico llenado a mano. Nuestra IA extraerá los datos y los asignará a cada jugador automáticamente.
          </p>
          <input 
            type="file" 
            accept="image/*" 
            capture="environment" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
          <Button onClick={triggerFileInput} className="w-full flex items-center gap-2">
            <ScanLine className="w-4 h-4" />
            Escanear Documento
          </Button>
        </div>
      </div>
    </div>
  );
}
