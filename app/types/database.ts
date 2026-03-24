// Database Types for Supabase Integration

export type ResourceType = 'Espacio' | 'Equipo';
export type RequestStatus = 'Pendiente' | 'Aprobada' | 'Rechazada' | 'Cancelada' | 'En préstamo' | 'Devuelta';

// Resource Interface (ready for Supabase)
export interface Resource {
  id: string;
  nombre: string;
  tipo: ResourceType;
  capacidad?: number;
  ubicacion?: string;
  disponible: boolean;
  imagen?: string;
  created_at?: string;
  updated_at?: string;
}

// Request Interface (ready for Supabase)
export interface ResourceRequest {
  id: string;
  resource_id: string;
  recurso: string;
  tipo: ResourceType;
  user_id: string;
  solicitante: string;
  fecha_inicio: string;
  hora_inicio: string;
  fecha_devolucion: string;
  hora_devolucion: string;
  motivo: string;
  estado: RequestStatus;
  motivo_rechazo?: string;
  created_at?: string;
  updated_at?: string;
}

// Form submission structure for POST requests
export interface CreateRequestPayload {
  resource_id: string;
  user_id: string;
  start_time: string; // ISO DateTime
  end_time: string;   // ISO DateTime
  purpose: string;
}

// API Response wrapper
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

// Supabase table names
export const TABLES = {
  RESOURCES: 'resources',
  REQUESTS: 'requests',
  USERS: 'users',
  AUDIT_LOG: 'audit_log'
} as const;
