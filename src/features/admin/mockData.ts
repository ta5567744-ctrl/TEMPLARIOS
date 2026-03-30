import { User, Payment } from '@/types';

export const MOCK_USERS: User[] = [
  { id: 'u1', role: 'admin', email: 'admin@test.com', firstName: 'Carlos', lastName: 'Director', birthDate: '1980-05-15' },
  { id: 'u2', role: 'coach', email: 'coach@test.com', firstName: 'Miguel', lastName: 'Entrenador', birthDate: '1985-08-22' },
  { id: 'p1', role: 'player', email: 'p1@test.com', firstName: 'Juan', lastName: 'Pérez', position: 'QB', jerseyNumber: 12, category: 'U15', birthDate: '2010-05-10', sizeJersey: 'M', sizeLycra: 'S', sizeShoes: '26', lastUniformDate: '2023-08-01' },
  { id: 'p2', role: 'player', email: 'p2@test.com', firstName: 'Luis', lastName: 'Gómez', position: 'WR', jerseyNumber: 88, category: 'U15', birthDate: '2010-11-20', sizeJersey: 'L', sizeLycra: 'M', sizeShoes: '28', lastUniformDate: '2024-01-15' },
  { id: 'p3', role: 'player', email: 'p3@test.com', firstName: 'Pedro', lastName: 'López', position: 'LB', jerseyNumber: 55, category: 'U18', birthDate: '2008-02-14', sizeJersey: 'XL', sizeLycra: 'L', sizeShoes: '29' },
];

export const MOCK_PAYMENTS: Payment[] = [
  { id: 'pay1', playerId: 'p1', concept: 'Temporada', amount: 1500, status: 'Pagado', dueDate: '2024-02-01', paidDate: '2024-01-28' },
  { id: 'pay2', playerId: 'p1', concept: 'Uniformes', amount: 800, status: 'Pendiente', dueDate: '2024-03-01' },
  { id: 'pay3', playerId: 'p2', concept: 'Temporada', amount: 1500, status: 'Vencido', dueDate: '2024-02-01' },
  { id: 'pay4', playerId: 'p3', concept: 'Torneo', amount: 500, status: 'Pagado', dueDate: '2024-04-01', paidDate: '2024-03-15' },
];
