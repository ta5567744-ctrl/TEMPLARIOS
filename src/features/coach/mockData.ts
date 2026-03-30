import { User, TeamEvent } from '@/types';

export const MOCK_PLAYERS: User[] = [
  { id: 'p1', role: 'player', email: 'p1@test.com', firstName: 'Carlos', lastName: 'García', position: 'QB', jerseyNumber: 12, category: 'U15', joinDate: '2023-01-15' },
  { id: 'p2', role: 'player', email: 'p2@test.com', firstName: 'Miguel', lastName: 'López', position: 'WR', jerseyNumber: 88, category: 'U15', joinDate: '2024-02-10' },
  { id: 'p3', role: 'player', email: 'p3@test.com', firstName: 'Jorge', lastName: 'Martínez', position: 'LB', jerseyNumber: 55, category: 'U15', joinDate: '2022-11-05' },
  { id: 'p4', role: 'player', email: 'p4@test.com', firstName: 'Luis', lastName: 'Hernández', position: 'DB', jerseyNumber: 24, category: 'U15', joinDate: '2023-08-20' },
  { id: 'p5', role: 'player', email: 'p5@test.com', firstName: 'Andrés', lastName: 'Pérez', position: 'C', jerseyNumber: 50, category: 'U15', joinDate: '2024-01-05' },
];

export const MOCK_EVENTS: TeamEvent[] = [
  { id: 'e1', title: 'Final de Conferencia', eventType: 'Partido', eventDate: '2026-04-10T10:00:00Z', opponent: 'Águilas', location: 'Estadio Principal' },
  { id: 'e2', title: 'Torneo Nacional Flag', eventType: 'Torneo', eventDate: '2026-05-15T08:00:00Z', location: 'Sede Monterrey' },
];
