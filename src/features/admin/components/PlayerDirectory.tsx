import React, { useState, useEffect } from 'react';
import { Users, Edit2, Save, X, Download } from 'lucide-react';
import { collection, onSnapshot, query, doc, updateDoc, orderBy, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { User } from '@/types';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';

export function PlayerDirectory() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<User>>({});

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('firstName'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setUsers(usersData);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleEditClick = (user: User) => {
    setEditingUserId(user.id);
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      category: user.category,
      position: user.position,
      jerseyNumber: user.jerseyNumber,
      role: user.role
    });
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
    setEditForm({});
  };

  const handleSaveEdit = async (userId: string) => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, editForm);
      toast.success('Perfil actualizado correctamente.');
      setEditingUserId(null);
      setEditForm({});
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const handleImportPlayers = async () => {
    setIsImporting(true);
    try {
      const playersToImport = [
        { "firstName": "DANILO FABIAN", "lastName": "HERNANDEZ MENDOZA", "birthYear": 2016, "age": 10 },
        { "firstName": "AITANA YAILIN", "lastName": "MOLANCO CANO", "birthYear": 2015, "age": 11 },
        { "firstName": "GRETEL SOFIA", "lastName": "PASTRANA SANTIAGO", "birthYear": 2015, "age": 11 },
        { "firstName": "MELANY YIPSI", "lastName": "RAMIREZ GONZALEZ", "birthYear": 2015, "age": 11 },
        { "firstName": "AIMEE FERNANDA", "lastName": "ALONSO ESPIRIDION", "birthYear": 2014, "age": 12 },
        { "firstName": "HÉCTOR YUREV", "lastName": "ILLESCA ORTEGA", "birthYear": 2014, "age": 12 },
        { "firstName": "IKER YUREV", "lastName": "ILLESCA ORTEGA", "birthYear": 2014, "age": 12 },
        { "firstName": "MARIA JOSE", "lastName": "PEREZ VALLE", "birthYear": 2014, "age": 12 },
        { "firstName": "THARA MONSERRATH", "lastName": "MENDOZA LOPEZ", "birthYear": 2014, "age": 12 },
        { "firstName": "MELANIE VALENTINA", "lastName": "ROLDAN VAZQUEZ", "birthYear": 2014, "age": 12 },
        { "firstName": "CARLOS DAVID", "lastName": "GONZALEZ ALFARO", "birthYear": 2013, "age": 13 },
        { "firstName": "ELIAN JULIAN", "lastName": "JUAREZ GARCIA", "birthYear": 2013, "age": 13 },
        { "firstName": "GENESIS AYME", "lastName": "SANCHEZ IBAÑEZ", "birthYear": 2013, "age": 13 },
        { "firstName": "MISHKA XIMENA", "lastName": "SERRANO J IMENEZ", "birthYear": 2013, "age": 13 },
        { "firstName": "RENATA", "lastName": "RAMIREZ PEREZ", "birthYear": 2013, "age": 13 },
        { "firstName": "FRIDA DANAE", "lastName": "GOMEZ KEYMURTH", "birthYear": 2013, "age": 13 },
        { "firstName": "ARANZA SURIA", "lastName": "SANCHEZ BARAJAS", "birthYear": 2012, "age": 14 },
        { "firstName": "EVAN SAID", "lastName": "GARCIA ORDOÑEZ", "birthYear": 2012, "age": 14 },
        { "firstName": "MARIA FERNANDA", "lastName": "JIMENEZ ROSALES", "birthYear": 2012, "age": 14 },
        { "firstName": "SEBASTIAN ALONSO", "lastName": "SOTO HERNANDEZ", "birthYear": 2012, "age": 14 },
        { "firstName": "SOFIA ZAZIL", "lastName": "ACOSTA LUCIO", "birthYear": 2012, "age": 14 },
        { "firstName": "YOSEMI", "lastName": "HERNANDEZ SUAREZ", "birthYear": 2012, "age": 14 },
        { "firstName": "ZOE GUADALUPE", "lastName": "HERNANDEZ MENDOZA", "birthYear": 2012, "age": 14 },
        { "firstName": "LIZBETH", "lastName": "RODRIGUEZ MARQUEZ", "birthYear": 2012, "age": 14 },
        { "firstName": "STEFANY", "lastName": "CAMARGO LOZANO", "birthYear": 2012, "age": 14 },
        { "firstName": "CAMILA", "lastName": "PEREZ RIVERA", "birthYear": 2012, "age": 14 },
        { "firstName": "CAMILA NICOLE", "lastName": "GAYTAN FLORES", "birthYear": 2011, "age": 15 },
        { "firstName": "DAIANA NICOLE", "lastName": "CRUZ HERNANDEZ", "birthYear": 2011, "age": 15 },
        { "firstName": "JADE", "lastName": "CISNEROS ALMAZAN", "birthYear": 2011, "age": 15 },
        { "firstName": "MATILDA", "lastName": "ROBLES GARCIA", "birthYear": 2011, "age": 15 },
        { "firstName": "MICHELLE FERNANDA", "lastName": "AGUILAR CALVILLO", "birthYear": 2011, "age": 15 },
        { "firstName": "XIMENA", "lastName": "HERNANDEZ GOMEZ", "birthYear": 2011, "age": 15 },
        { "firstName": "ARANZA PAOLA", "lastName": "CABRERA SANCHEZ", "birthYear": 2010, "age": 16 },
        { "firstName": "MEGAN GRISELLE", "lastName": "BARRETO VILLARRUEL", "birthYear": 2010, "age": 16 },
        { "firstName": "SOFIA AMAIRANI", "lastName": "VARGAS MORALES", "birthYear": 2010, "age": 16 },
        { "firstName": "TATIANA", "lastName": "RUIZ", "birthYear": 2010, "age": 16 },
        { "firstName": "EVELYN CRISTAL", "lastName": "BOLAÑOS ZARATE", "birthYear": 2010, "age": 16 },
        { "firstName": "JADE", "lastName": "AVILA RIOS", "birthYear": 2010, "age": 16 },
        { "firstName": "ALEJANDRA", "lastName": "ORTIZ OLVERA", "birthYear": 2009, "age": 17 },
        { "firstName": "FABIOLA COSETTE", "lastName": "GALVEZ FRANCISCO", "birthYear": 2009, "age": 17 },
        { "firstName": "KARLA", "lastName": "MONDRAGON RAMIREZ", "birthYear": 2009, "age": 17 },
        { "firstName": "MARIANA", "lastName": "MEDINA VALDOVINOS", "birthYear": 2009, "age": 17 },
        { "firstName": "PAULA XIMENA", "lastName": "GUTIERREZ PERALTA", "birthYear": 2009, "age": 17 },
        { "firstName": "IVONNE JOSSELYN", "lastName": "AVILES SOTO", "birthYear": 2009, "age": 17 },
        { "firstName": "MARIANA", "lastName": "JUAREZ ZUÑIGA", "birthYear": 2009, "age": 17 },
        { "firstName": "BRENDA MAYTE", "lastName": "HERRERA FLORES", "birthYear": 2008, "age": 18 },
        { "firstName": "VALERIA", "lastName": "FLORES GOMEZ", "birthYear": 2008, "age": 18 },
        { "firstName": "ROMINA ZOE", "lastName": "BOLAÑOS MACIAS", "birthYear": 2008, "age": 18 },
        { "firstName": "JAZMIN", "lastName": "SILVA BETANCOURT", "birthYear": 2008, "age": 18 },
        { "firstName": "RENATA", "lastName": "YAÑEZ URBINA", "birthYear": 2008, "age": 18 },
        { "firstName": "ANDREA", "lastName": "ILLESCA SOTO", "birthYear": 2007, "age": 19 },
        { "firstName": "DANIELA", "lastName": "CRUZ PEREZ", "birthYear": 2007, "age": 19 },
        { "firstName": "MASSIEL", "lastName": "PINEDA DELGADO", "birthYear": 2007, "age": 19 },
        { "firstName": "PAOLA DANIELA", "lastName": "PICAZO VELAZQUEZ", "birthYear": 2007, "age": 19 },
        { "firstName": "STEPHANIE CITLALI", "lastName": "BUENABAD GOROSPE", "birthYear": 2007, "age": 19 },
        { "firstName": "TAMARA ELENA", "lastName": "LOPEZ CHAVEZ", "birthYear": 2006, "age": 20 },
        { "firstName": "ANAHI MICHELLE", "lastName": "SANCHEZ IBAÑEZ", "birthYear": 2006, "age": 20 },
        { "firstName": "ANGELES", "lastName": "AGUILAR CASTRO", "birthYear": 2006, "age": 20 },
        { "firstName": "ARLETTE ELIZABETH", "lastName": "ISLAS RAMIREZ", "birthYear": 2006, "age": 20 },
        { "firstName": "MELANI VALENTINA", "lastName": "VARGAS NOVOA", "birthYear": 2006, "age": 20 },
        { "firstName": "JESSICA A", "lastName": "DERAS MENDOZA", "birthYear": 2006, "age": 20 },
        { "firstName": "ZOE FIGUEROA", "lastName": "FIGUEROA MARQUEZ", "birthYear": 2005, "age": 21 },
        { "firstName": "ALESSA XIMENA", "lastName": "TOLEDO ALFARO", "birthYear": 2004, "age": 22 },
        { "firstName": "ANGELICA GABRIELA", "lastName": "CAMACHO SANCHEZ", "birthYear": 2004, "age": 22 },
        { "firstName": "KARLA GERALDINE", "lastName": "FLORES VEGA", "birthYear": 2002, "age": 24 },
        { "firstName": "DANA PAMELA", "lastName": "MEDINA ORDOÑO", "birthYear": 2006, "age": 20 }
      ];

      let importedCount = 0;
      for (const player of playersToImport) {
        const existingUser = users.find(u => 
          u.firstName === player.firstName && u.lastName === player.lastName
        );

        if (!existingUser) {
          const newId = doc(collection(db, 'users')).id;
          
          const cleanString = (str: string) => 
            str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9\s]/g, "").trim().replace(/\s+/g, '.');
            
          const email = `${cleanString(player.firstName)}.${cleanString(player.lastName)}@templarios.com`;
          
          await setDoc(doc(db, 'users', newId), {
            uid: newId,
            firstName: player.firstName,
            lastName: player.lastName,
            email: email,
            role: 'player',
            birthDate: `${player.birthYear}-01-01`,
            category: 'Femenil',
            createdAt: new Date().toISOString()
          });
          importedCount++;
        }
      }
      
      toast.success(`Se importaron ${importedCount} jugadoras exitosamente.`);
    } catch (error) {
      console.error("Error importing players:", error);
      toast.error("Error al importar jugadoras.");
      handleFirestoreError(error, OperationType.CREATE, 'users');
    } finally {
      setIsImporting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Cargando directorio..." className="h-[400px]" />;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-templario-black)] flex items-center gap-2">
            <Users className="w-6 h-6 text-[var(--color-templario-gold)]" />
            Directorio de Usuarios
          </h2>
          <p className="text-sm text-gray-500">Administra los perfiles y roles de los usuarios del sistema</p>
        </div>
        <Button 
          onClick={handleImportPlayers} 
          disabled={isImporting}
          className="bg-[var(--color-templario-gold)] hover:bg-yellow-600 text-black whitespace-nowrap"
        >
          <Download className="w-4 h-4 mr-2" />
          {isImporting ? 'Importando...' : 'Importar Jugadoras (PDF)'}
        </Button>
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
              <th className="p-4 font-medium">Nombre</th>
              <th className="p-4 font-medium">Rol</th>
              <th className="p-4 font-medium">Categoría</th>
              <th className="p-4 font-medium">Posición</th>
              <th className="p-4 font-medium">Jersey</th>
              <th className="p-4 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                <td className="p-4 font-medium text-[var(--color-templario-black)]">
                  {editingUserId === user.id ? (
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        className="w-full p-1 border border-gray-300 rounded text-sm"
                        value={editForm.firstName || ''}
                        onChange={e => setEditForm({...editForm, firstName: e.target.value})}
                        placeholder="Nombre"
                      />
                      <input 
                        type="text" 
                        className="w-full p-1 border border-gray-300 rounded text-sm"
                        value={editForm.lastName || ''}
                        onChange={e => setEditForm({...editForm, lastName: e.target.value})}
                        placeholder="Apellido"
                      />
                    </div>
                  ) : (
                    `${user.firstName} ${user.lastName}`
                  )}
                </td>
                <td className="p-4">
                  {editingUserId === user.id ? (
                    <select 
                      className="w-full p-1 border border-gray-300 rounded text-sm"
                      value={editForm.role || ''}
                      onChange={e => setEditForm({...editForm, role: e.target.value as any})}
                    >
                      <option value="player">Jugador</option>
                      <option value="coach">Coach</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className={`px-2 py-1 rounded-md text-xs font-semibold ${
                      user.role === 'admin' ? 'bg-red-100 text-red-700' :
                      user.role === 'coach' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {user.role}
                    </span>
                  )}
                </td>
                <td className="p-4">
                  {editingUserId === user.id ? (
                    <input 
                      type="text" 
                      className="w-full p-1 border border-gray-300 rounded text-sm"
                      value={editForm.category || ''}
                      onChange={e => setEditForm({...editForm, category: e.target.value})}
                    />
                  ) : (
                    <span className="text-gray-600">{user.category || '-'}</span>
                  )}
                </td>
                <td className="p-4">
                  {editingUserId === user.id ? (
                    <input 
                      type="text" 
                      className="w-full p-1 border border-gray-300 rounded text-sm"
                      value={editForm.position || ''}
                      onChange={e => setEditForm({...editForm, position: e.target.value})}
                    />
                  ) : (
                    <span className="text-gray-600">{user.position || '-'}</span>
                  )}
                </td>
                <td className="p-4">
                  {editingUserId === user.id ? (
                    <input 
                      type="text" 
                      className="w-20 p-1 border border-gray-300 rounded text-sm"
                      value={editForm.jerseyNumber || ''}
                      onChange={e => setEditForm({...editForm, jerseyNumber: e.target.value})}
                    />
                  ) : (
                    <span className="text-gray-600">{user.jerseyNumber ? `#${user.jerseyNumber}` : '-'}</span>
                  )}
                </td>
                <td className="p-4 text-right">
                  {editingUserId === user.id ? (
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={handleCancelEdit} className="text-gray-500 border-gray-200 hover:bg-gray-100">
                        <X className="w-4 h-4" />
                      </Button>
                      <Button size="sm" onClick={() => handleSaveEdit(user.id)} className="bg-green-600 hover:bg-green-700 text-white">
                        <Save className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => handleEditClick(user)} className="text-gray-600 border-gray-200 hover:bg-gray-100">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
