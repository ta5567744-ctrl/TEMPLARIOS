export type Role = 'admin' | 'coach' | 'player' | 'parent';

export interface User {
  id: string;
  uid?: string;
  role: Role;
  email: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  category?: string;
  position?: string;
  jerseyNumber?: number;
  joinDate?: string;
  lastUniformDate?: string;
  sizeJersey?: string;
  sizeLycra?: string;
  sizeShoes?: string;
  avatarUrl?: string;
}

export type PaymentConcept = 'Temporada' | 'Derechos' | 'Uniformes' | 'Torneo' | 'Otro';
export type PaymentStatus = 'Pendiente' | 'Pagado' | 'Vencido';

export interface Payment {
  id: string;
  playerId: string;
  concept: PaymentConcept;
  amount: number;
  status: PaymentStatus;
  dueDate: string;
  paidDate?: string;
}

export type EventType = 'Partido' | 'Torneo' | 'Entrenamiento';

export interface TeamEvent {
  id: string;
  title: string;
  eventType: EventType;
  eventDate: string;
  location?: string;
  opponent?: string;
  finalScore?: string;
}

export type CallupStatus = 'Convocado' | 'Confirmado' | 'Ausente' | 'Asistió';

export interface Callup {
  id: string;
  eventId: string;
  playerId: string;
  status: CallupStatus;
}

export interface EvaluationTraining {
  id: string;
  playerId: string;
  evaluationDate: string;
  speed40yd?: number;
  agilityCone?: number;
  strengthReps?: number;
  coachNotes?: string;
}

export interface EvaluationMatch {
  id: string;
  playerId: string;
  eventId: string;
  passingTds: number;
  receptions: number;
  flagsPulled: number;
  sacks: number;
  interceptions: number;
  coachNotes?: string;
}
