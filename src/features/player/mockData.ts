import { User, EvaluationTraining, EvaluationMatch } from '@/types';

export const CURRENT_PLAYER: User = {
  id: 'p1',
  role: 'player',
  email: 'p1@test.com',
  firstName: 'Juan',
  lastName: 'Pérez',
  position: 'QB',
  jerseyNumber: 12,
  category: 'U15',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=JuanPerez&backgroundColor=f3f4f6',
};

export const PLAYER_STATS = {
  overall: 88,
  speed: 85,
  agility: 90,
  strength: 78,
  passing: 92,
  iq: 89,
};

export const LEADERBOARD_DATA = [
  { id: 'p1', name: 'Juan Pérez', position: 'QB', points: 1250, trend: 'up' },
  { id: 'p2', name: 'Miguel López', position: 'WR', points: 1180, trend: 'up' },
  { id: 'p3', name: 'Jorge Martínez', position: 'LB', points: 1150, trend: 'down' },
  { id: 'p4', name: 'Luis Hernández', position: 'DB', points: 1090, trend: 'same' },
  { id: 'p5', name: 'Andrés Pérez', position: 'C', points: 980, trend: 'up' },
];

export const AI_FEEDBACK = [
  {
    id: 1,
    type: 'improvement',
    title: 'Mejora en lectura de defensiva',
    description: 'Tus estadísticas muestran 2 intercepciones en el último juego. Te sugerimos repasar las lecturas de coberturas Cover 2 y Cover 3.',
    actionText: 'Ver Video de Lecturas',
    actionUrl: '#',
  },
  {
    id: 2,
    type: 'strength',
    title: 'Excelente precisión en pases cortos',
    description: 'Completaste el 85% de tus pases en rutas Slant y Quick Out. ¡Sigue así, es tu punto más fuerte!',
  }
];
