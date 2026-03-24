import { supabase, isSupabaseConfigured, TABLES } from '../lib/supabase';
// Simulated delay for async operations
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
// Mock data - will be replaced with Supabase queries
const MOCK_RESOURCES = [
    {
        id: "ESP-001",
        nombre: "Auditorio Principal",
        tipo: "Espacio",
        capacidad: 300,
        ubicacion: "Edificio A - Planta Baja",
        disponible: true,
        imagen: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400",
        created_at: "2026-01-15T10:00:00Z",
        updated_at: "2026-03-10T08:30:00Z"
    },
    {
        id: "ESP-002",
        nombre: "Laboratorio de Cómputo 4",
        tipo: "Espacio",
        capacidad: 35,
        ubicacion: "Edificio B - Piso 2",
        disponible: true,
        imagen: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400",
        created_at: "2026-01-20T11:00:00Z",
        updated_at: "2026-03-08T15:20:00Z"
    },
    {
        id: "ESP-003",
        nombre: "Sala de Juntas Rectoría",
        tipo: "Espacio",
        capacidad: 15,
        ubicacion: "Edificio Administrativo",
        disponible: false,
        imagen: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400",
        created_at: "2026-02-01T09:00:00Z",
        updated_at: "2026-03-11T14:00:00Z"
    },
    {
        id: "ESP-004",
        nombre: "Aula Magna 102",
        tipo: "Espacio",
        capacidad: 50,
        ubicacion: "Edificio C - Piso 1",
        disponible: true,
        imagen: "https://images.unsplash.com/photo-1562774053-701939374585?w=400",
        created_at: "2026-02-10T10:30:00Z",
        updated_at: "2026-03-09T11:45:00Z"
    },
    {
        id: "EQP-001",
        nombre: "Laptop Dell Latitude 5420",
        tipo: "Equipo",
        ubicacion: "Centro de Recursos",
        disponible: true,
        imagen: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
        created_at: "2026-01-25T12:00:00Z",
        updated_at: "2026-03-10T16:30:00Z"
    },
    {
        id: "EQP-002",
        nombre: "Proyector Epson PowerLite",
        tipo: "Equipo",
        ubicacion: "Centro de Recursos",
        disponible: true,
        imagen: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400",
        created_at: "2026-01-28T13:00:00Z",
        updated_at: "2026-03-11T09:15:00Z"
    },
    {
        id: "EQP-003",
        nombre: "Microscopio Binocular",
        tipo: "Equipo",
        ubicacion: "Laboratorio de Biología",
        disponible: false,
        imagen: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400",
        created_at: "2026-02-05T14:00:00Z",
        updated_at: "2026-03-10T10:00:00Z"
    },
    {
        id: "EQP-004",
        nombre: "Cámara Canon EOS R6",
        tipo: "Equipo",
        ubicacion: "Centro de Recursos",
        disponible: true,
        imagen: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400",
        created_at: "2026-02-12T15:00:00Z",
        updated_at: "2026-03-11T13:20:00Z"
    }
];
const MOCK_REQUESTS = [
    {
        id: "REQ-045",
        resource_id: "EQP-001",
        recurso: "Laptop Dell Latitude 5420",
        tipo: "Equipo",
        user_id: "user-002", // Valeria Lagunas
        solicitante: "Valeria Lagunas",
        fecha_inicio: "2026-03-12",
        hora_inicio: "12:00",
        fecha_devolucion: "2026-03-12",
        hora_devolucion: "15:00",
        motivo: "Exposición de Proyecto Integrador",
        estado: "En préstamo",
        created_at: "2026-03-11T10:30:00Z",
        updated_at: "2026-03-12T12:00:00Z"
    },
    {
        id: "REQ-046",
        resource_id: "EQP-002",
        recurso: "Proyector Epson PowerLite",
        tipo: "Equipo",
        user_id: "user-003", // Luis Castelar
        solicitante: "Luis Castelar",
        fecha_inicio: "2026-03-13",
        hora_inicio: "09:00",
        fecha_devolucion: "2026-03-13",
        hora_devolucion: "11:00",
        motivo: "Presentación de proyecto final",
        estado: "Aprobada",
        created_at: "2026-03-10T14:20:00Z",
        updated_at: "2026-03-11T08:15:00Z"
    },
    {
        id: "REQ-038",
        resource_id: "ESP-001",
        recurso: "Auditorio Principal",
        tipo: "Espacio",
        user_id: "user-002", // Valeria Lagunas
        solicitante: "Valeria Lagunas",
        fecha_inicio: "2026-03-18",
        hora_inicio: "14:00",
        fecha_devolucion: "2026-03-18",
        hora_devolucion: "17:00",
        motivo: "Presentación de Tesis",
        estado: "Aprobada",
        created_at: "2026-03-05T11:00:00Z",
        updated_at: "2026-03-06T09:30:00Z"
    },
    {
        id: "REQ-047",
        resource_id: "ESP-002",
        recurso: "Laboratorio de Cómputo 4",
        tipo: "Espacio",
        user_id: "user-003", // Luis Castelar
        solicitante: "Luis Castelar",
        fecha_inicio: "2026-03-15",
        hora_inicio: "10:00",
        fecha_devolucion: "2026-03-15",
        hora_devolucion: "13:00",
        motivo: "Práctica de programación avanzada",
        estado: "Pendiente",
        created_at: "2026-03-11T16:45:00Z",
        updated_at: "2026-03-11T16:45:00Z"
    },
    {
        id: "REQ-029",
        resource_id: "EQP-002",
        recurso: "Proyector Epson PowerLite",
        tipo: "Equipo",
        user_id: "user-002", // Valeria Lagunas
        solicitante: "Valeria Lagunas",
        fecha_inicio: "2026-03-05",
        hora_inicio: "10:00",
        fecha_devolucion: "2026-03-05",
        hora_devolucion: "12:00",
        motivo: "Clase práctica de diseño gráfico",
        estado: "Devuelta",
        created_at: "2026-03-01T09:00:00Z",
        updated_at: "2026-03-05T12:30:00Z"
    },
    {
        id: "REQ-051",
        resource_id: "ESP-003",
        recurso: "Sala de Juntas Rectoría",
        tipo: "Espacio",
        user_id: "user-002", // Valeria Lagunas
        solicitante: "Valeria Lagunas",
        fecha_inicio: "2026-03-20",
        hora_inicio: "09:00",
        fecha_devolucion: "2026-03-20",
        hora_devolucion: "11:00",
        motivo: "Reunión de proyecto colaborativo",
        estado: "Pendiente",
        created_at: "2026-03-10T13:20:00Z",
        updated_at: "2026-03-10T13:20:00Z"
    },
    {
        id: "REQ-032",
        resource_id: "ESP-003",
        recurso: "Sala de Juntas Rectoría",
        tipo: "Espacio",
        user_id: "user-002", // Valeria Lagunas
        solicitante: "Valeria Lagunas",
        fecha_inicio: "2026-03-08",
        hora_inicio: "14:00",
        fecha_devolucion: "2026-03-08",
        hora_devolucion: "16:00",
        motivo: "Sesión de tutoría grupal",
        estado: "Rechazada",
        motivo_rechazo: "La sala está reservada por Rectoría para una junta ejecutiva urgente. Por favor seleccione otro espacio o horario.",
        created_at: "2026-03-05T09:15:00Z",
        updated_at: "2026-03-06T11:30:00Z"
    },
    {
        id: "REQ-035",
        resource_id: "EQP-003",
        recurso: "Microscopio Binocular",
        tipo: "Equipo",
        user_id: "user-003", // Luis Castelar
        solicitante: "Luis Castelar",
        fecha_inicio: "2026-03-10",
        hora_inicio: "08:00",
        fecha_devolucion: "2026-03-10",
        hora_devolucion: "12:00",
        motivo: "Investigación de laboratorio",
        estado: "Rechazada",
        motivo_rechazo: "El equipo se encuentra en mantenimiento preventivo programado y no estará disponible hasta el 15 de marzo.",
        created_at: "2026-03-07T10:00:00Z",
        updated_at: "2026-03-07T14:45:00Z"
    }
];
// API Functions (ready for Supabase)
/**
 * Fetch all available resources
 * Supabase equivalent: supabase.from('resources').select('*').eq('disponible', true)
 */
export async function fetchResources() {
    await delay(800); // Simulate network delay
    return MOCK_RESOURCES;
}
/**
 * Fetch resources filtered by search query
 * Supabase equivalent: supabase.from('resources').select('*').ilike('nombre', `%${query}%`)
 */
export async function searchResources(query) {
    await delay(500);
    const lowerQuery = query.toLowerCase();
    return MOCK_RESOURCES.filter(resource => resource.nombre.toLowerCase().includes(lowerQuery) ||
        resource.ubicacion?.toLowerCase().includes(lowerQuery));
}
/**
 * Fetch requests for a specific user
 * Supabase equivalent: supabase.from('requests').select('*').eq('user_id', userId).order('created_at', { ascending: false })
 */
export async function fetchUserRequests(userId) {
    await delay(700);
    return MOCK_REQUESTS
        .filter(request => request.user_id === userId)
        .sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime());
}
/**
 * Fetch all requests (Admin only)
 * Supabase equivalent: supabase.from('requests').select('*').order('created_at', { ascending: false })
 */
export async function fetchAllRequests() {
    await delay(900);
    return MOCK_REQUESTS.sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime());
}
/**
 * Create a new resource request
 * Supabase equivalent: supabase.from('requests').insert([payload])
 */
export async function createRequest(payload) {
    await delay(1000); // Simulate network delay
    // Find the resource to get its details
    const resource = MOCK_RESOURCES.find(r => r.id === payload.resource_id);
    if (!resource) {
        throw new Error('Resource not found');
    }
    // Parse ISO datetime strings
    const startDateTime = new Date(payload.start_time);
    const endDateTime = new Date(payload.end_time);
    // Create the new request
    const newRequest = {
        id: `REQ-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        resource_id: payload.resource_id,
        recurso: resource.nombre,
        tipo: resource.tipo,
        user_id: payload.user_id,
        solicitante: '', // Will be filled from user data
        fecha_inicio: startDateTime.toISOString().split('T')[0],
        hora_inicio: startDateTime.toTimeString().slice(0, 5),
        fecha_devolucion: endDateTime.toISOString().split('T')[0],
        hora_devolucion: endDateTime.toTimeString().slice(0, 5),
        motivo: payload.purpose,
        estado: 'Pendiente',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    // In real app, this would save to Supabase
    MOCK_REQUESTS.unshift(newRequest);
    return newRequest;
}
/**
 * Update user profile (phone and password)
 * Supabase equivalent: supabase.from('users').update({ phone }).eq('id', userId)
 * For password: supabase.auth.updateUser({ password: newPassword })\n */
export async function updateUserProfile(userId, updates) {
    await delay(800);
    // In real implementation, this would update Supabase
    return true;
}
/**
 * Update request status
 * Supabase equivalent: supabase.from('requests').update({ estado, motivo_rechazo }).eq('id', requestId)
 */
export async function updateRequestStatus(requestId, status, rejectionReason) {
    await delay(500);
    const requestIndex = MOCK_REQUESTS.findIndex(r => r.id === requestId);
    if (requestIndex !== -1) {
        MOCK_REQUESTS[requestIndex].estado = status;
        MOCK_REQUESTS[requestIndex].updated_at = new Date().toISOString();
        if (rejectionReason) {
            MOCK_REQUESTS[requestIndex].motivo_rechazo = rejectionReason;
        }
        return true;
    }
    return false;
}
/**
 * Real-time subscription setup (for Supabase)
 * Example: supabase.channel('resources').on('postgres_changes', { event: '*', schema: 'public', table: 'resources' }, callback).subscribe()
 */
export function subscribeToResourceChanges(callback) {
    if (!isSupabaseConfigured() || !supabase) {
        return () => { }; // No-op when Supabase is not configured
    }
    const channel = supabase
        .channel('resources-changes')
        .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: TABLES.RESOURCES
    }, callback)
        .subscribe();
    // Return cleanup function
    return () => {
        supabase.removeChannel(channel);
    };
}
/**
 * Real-time subscription for user's requests
 * Example: supabase.channel('user_requests').on('postgres_changes', { event: '*', schema: 'public', table: 'requests', filter: `user_id=eq.${userId}` }, callback).subscribe()
 */
export function subscribeToUserRequests(userId, callback) {
    if (!isSupabaseConfigured() || !supabase) {
        return () => { }; // No-op when Supabase is not configured
    }
    const channel = supabase
        .channel(`user-requests-${userId}`)
        .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: TABLES.REQUESTS,
        filter: `user_id=eq.${userId}`
    }, callback)
        .subscribe();
    // Return cleanup function
    return () => {
        supabase.removeChannel(channel);
    };
}
/**
 * Real-time subscription for all requests (Admin only)
 */
export function subscribeToAllRequests(callback) {
    if (!isSupabaseConfigured() || !supabase) {
        return () => { }; // No-op when Supabase is not configured
    }
    const channel = supabase
        .channel('all-requests-changes')
        .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: TABLES.REQUESTS
    }, callback)
        .subscribe();
    // Return cleanup function
    return () => {
        supabase.removeChannel(channel);
    };
}
