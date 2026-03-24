import React, { useState, useMemo } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  X, 
  Edit3, 
  History as HistoryIcon, 
  Power, 
  Check, 
  XCircle,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Info,
  Building2,
  Users as UsersIcon,
  MapPin,
  Clock,
  RefreshCcw,
  Inbox,
  Eye,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { DashboardLayout } from "../components/DashboardLayout";
import { useNavigate } from "react-router";

// --- Types ---

interface Reservation {
  id: string;
  usuario: string;
  fecha: string;
  estado: "Aprobada" | "Finalizada" | "Cancelada";
}

interface Space {
  id: string;
  nombre: string;
  tipo: string;
  ubicacion: string;
  capacidad: number;
  permiteEstudiantes: boolean;
  activo: boolean; // New field for "Estado" (Activo/Inactivo)
  estadoUso: "Disponible" | "Ocupado" | "Mantenimiento"; // Renamed
  descripcion: string;
  reservas: Reservation[];
}

// --- Mock Data ---

const INITIAL_SPACES: Space[] = [
  { 
    id: "1", 
    nombre: "Auditorio Principal", 
    tipo: "Auditorio", 
    ubicacion: "Edificio C - Planta Baja", 
    capacidad: 250, 
    permiteEstudiantes: true, 
    activo: true,
    estadoUso: "Disponible",
    descripcion: "Espacio amplio para conferencias y eventos institucionales.",
    reservas: [
      { id: "r15", usuario: "Dra. Silvia Ramírez", fecha: "2026-03-13", estado: "Aprobada" },
      { id: "r14", usuario: "Ing. Pedro Vargas", fecha: "2026-03-11", estado: "Finalizada" },
      { id: "r13", usuario: "Lic. Fernanda Castro", fecha: "2026-03-09", estado: "Finalizada" },
      { id: "r12", usuario: "Mtro. Andrés Medina", fecha: "2026-03-07", estado: "Finalizada" },
      { id: "r11", usuario: "Dra. Liliana Ruiz", fecha: "2026-03-05", estado: "Finalizada" },
      { id: "r10", usuario: "Ing. Gustavo Herrera", fecha: "2026-03-03", estado: "Finalizada" },
      { id: "r9", usuario: "Lic. Mónica Silva", fecha: "2026-03-01", estado: "Finalizada" },
      { id: "r8", usuario: "Dr. Raúl Mendoza", fecha: "2026-02-27", estado: "Finalizada" },
      { id: "r7", usuario: "Ing. Claudia Torres", fecha: "2026-02-24", estado: "Finalizada" },
      { id: "r6", usuario: "Lic. Jorge Navarro", fecha: "2026-02-21", estado: "Finalizada" },
      { id: "r5", usuario: "Mtro. Eduardo Cruz", fecha: "2026-02-18", estado: "Cancelada" },
      { id: "r4", usuario: "Dra. Patricia Reyes", fecha: "2026-02-15", estado: "Finalizada" },
      { id: "r3", usuario: "Ing. Alberto Luna", fecha: "2026-02-12", estado: "Finalizada" },
      { id: "r2", usuario: "Lic. Marta Sanchez", fecha: "2026-02-10", estado: "Finalizada" },
      { id: "r1", usuario: "Ing. Roberto Garcia", fecha: "2026-02-08", estado: "Finalizada" }
    ]
  },
  { 
    id: "2", 
    nombre: "Laboratorio de Computo 4", 
    tipo: "Laboratorio", 
    ubicacion: "Edificio B - 2do Piso", 
    capacidad: 45, 
    permiteEstudiantes: true, 
    activo: true,
    estadoUso: "Disponible",
    descripcion: "Equipado con 45 estaciones de trabajo de alto rendimiento.",
    reservas: []
  },
  { 
    id: "3", 
    nombre: "Sala de Juntas Rectoría", 
    tipo: "Sala de Juntas", 
    ubicacion: "Edificio Administrativo", 
    capacidad: 15, 
    permiteEstudiantes: false, 
    activo: false,
    estadoUso: "Mantenimiento",
    descripcion: "Sala ejecutiva para reuniones de alta dirección.",
    reservas: [
      { id: "r20", usuario: "Dr. Héctor Morales", fecha: "2026-03-12", estado: "Finalizada" },
      { id: "r19", usuario: "Lic. Valeria Jiménez", fecha: "2026-03-10", estado: "Finalizada" },
      { id: "r18", usuario: "Ing. Francisco Domínguez", fecha: "2026-03-08", estado: "Finalizada" },
      { id: "r17", usuario: "Mtro. Gabriel Santos", fecha: "2026-03-06", estado: "Finalizada" },
      { id: "r16", usuario: "Dra. Isabel Flores", fecha: "2026-03-04", estado: "Finalizada" },
      { id: "r15", usuario: "Ing. Antonio Vega", fecha: "2026-03-02", estado: "Finalizada" },
      { id: "r14", usuario: "Lic. Carolina Ortiz", fecha: "2026-02-28", estado: "Finalizada" },
      { id: "r13", usuario: "Dr. Miguel Salazar", fecha: "2026-02-25", estado: "Finalizada" },
      { id: "r12", usuario: "Ing. Diana Romero", fecha: "2026-02-22", estado: "Finalizada" },
      { id: "r11", usuario: "Mtro. Sergio Beltrán", fecha: "2026-02-19", estado: "Finalizada" },
      { id: "r10", usuario: "Dra. Beatriz Pacheco", fecha: "2026-02-16", estado: "Cancelada" },
      { id: "r9", usuario: "Ing. Luis Medina", fecha: "2026-02-13", estado: "Finalizada" },
      { id: "r8", usuario: "Lic. Carmen Ramos", fecha: "2026-02-10", estado: "Finalizada" },
      { id: "r7", usuario: "Dr. Fernando Peña", fecha: "2026-02-07", estado: "Finalizada" },
      { id: "r6", usuario: "Mtro. Ricardo Luna", fecha: "2026-02-04", estado: "Finalizada" },
      { id: "r5", usuario: "Dra. Lorena Gutiérrez", fecha: "2026-02-01", estado: "Finalizada" },
      { id: "r4", usuario: "Ing. Pablo Ríos", fecha: "2026-01-29", estado: "Finalizada" },
      { id: "r3", usuario: "Dr. Alejandro Ruiz", fecha: "2026-01-26", estado: "Cancelada" }
    ]
  },
  { 
    id: "4", 
    nombre: "Aula Magna 102", 
    tipo: "Aula", 
    ubicacion: "Edificio A - 1er Piso", 
    capacidad: 60, 
    permiteEstudiantes: true, 
    activo: true,
    estadoUso: "Disponible",
    descripcion: "Aula equipada con proyector y sistema de audio.",
    reservas: []
  }
];

export default function SpaceManagement() {
  const navigate = useNavigate();
  const [spaces, setSpaces] = useState<Space[]>(INITIAL_SPACES);
  
  // Filter States
  const [filterEstado, setFilterEstado] = useState<string>("all");
  const [filterAcceso, setFilterAcceso] = useState<string>("all");
  const [filterCapacidad, setFilterCapacidad] = useState<string>("all");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Selection states
  const [editingSpace, setEditingSpace] = useState<Space | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [historySpace, setHistorySpace] = useState<Space | null>(null);
  const [protectionAlert, setProtectionAlert] = useState<Space | null>(null);

  // Confirmation Dialog State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    confirmText?: string;
    isDanger?: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  const handleOpenModal = (space: Space, viewMode: boolean) => {
    setEditingSpace(space);
    setIsViewMode(viewMode);
  };

  // Handlers with Confirmation
  const handleToggleStatus = (space: Space) => {
    const action = space.activo ? "desactivar" : "activar";
    setConfirmDialog({
      isOpen: true,
      title: `${action === "desactivar" ? "Desactivar" : "Activar"} Espacio`,
      message: `¿Está seguro que desea ${action} el espacio "${space.nombre}"?${space.activo ? " Esto impedirá nuevas reservas." : ""}`,
      isDanger: space.activo,
      confirmText: action === "desactivar" ? "Desactivar" : "Activar",
      onConfirm: () => {
        setSpaces(prev => prev.map(s => {
          if (s.id === space.id) {
            return { ...s, activo: !s.activo };
          }
          return s;
        }));
        toast.success(`Espacio ${action === "desactivar" ? "desactivado" : "activado"} correctamente.`);
        setConfirmDialog({ ...confirmDialog, isOpen: false });
      }
    });
  };

  const handleToggleEstadoUso = (space: Space) => {
    if (space.estadoUso === "Disponible") {
      // Check for active bookings
      const hasActiveBookings = space.reservas.some(r => r.estado === "Aprobada");
      if (hasActiveBookings) {
        setProtectionAlert(space);
        return;
      }
    }
    
    setSpaces(prev => prev.map(s => {
      if (s.id === space.id) {
        return { ...s, estadoUso: s.estadoUso === "Disponible" ? "Mantenimiento" : "Disponible" };
      }
      return s;
    }));
    toast.success("Disponibilidad actualizada.");
  };

  const handleSaveSpace = (formData: Partial<Space>) => {
    if (editingSpace) {
      setConfirmDialog({
        isOpen: true,
        title: "Guardar Cambios",
        message: `¿Está seguro que desea guardar los cambios realizados al espacio "${editingSpace.nombre}"?`,
        confirmText: "Guardar",
        onConfirm: () => {
          setSpaces(prev => prev.map(s => s.id === editingSpace.id ? { ...s, ...formData } : s));
          toast.success("Espacio actualizado correctamente.");
          setEditingSpace(null);
          setIsViewMode(false);
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        }
      });
    } else {
      setConfirmDialog({
        isOpen: true,
        title: "Registrar Nuevo Espacio",
        message: `¿Está seguro que desea registrar el nuevo espacio "${formData.nombre}"?`,
        confirmText: "Registrar",
        onConfirm: () => {
          const newSpace: Space = {
            id: Math.random().toString(36).substr(2, 9),
            nombre: formData.nombre || "",
            tipo: formData.tipo || "",
            ubicacion: formData.ubicacion || "",
            capacidad: formData.capacidad || 0,
            permiteEstudiantes: formData.permiteEstudiantes || false,
            activo: true,
            estadoUso: (formData.estadoUso as any) || "Disponible",
            descripcion: formData.descripcion || "",
            reservas: []
          };
          setSpaces(prev => [newSpace, ...prev]);
          toast.success("Nuevo espacio registrado correctamente.");
          setIsCreating(false);
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        }
      });
    }
  };

  const handleFilterEstadoChange = (value: string) => {
    setFilterEstado(value);
    setFilterAcceso("all");
    setFilterCapacidad("all");
    setCurrentPage(1);
  };

  const handleFilterAccesoChange = (value: string) => {
    setFilterAcceso(value);
    setFilterEstado("all");
    setFilterCapacidad("all");
    setCurrentPage(1);
  };

  const handleFilterCapacidadChange = (value: string) => {
    setFilterCapacidad(value);
    setFilterEstado("all");
    setFilterAcceso("all");
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilterEstado("all");
    setFilterAcceso("all");
    setFilterCapacidad("all");
    setCurrentPage(1);
  };

  const filteredSpaces = useMemo(() => {
    return spaces.filter(space => {
      if (filterEstado !== "all" && space.estadoUso !== filterEstado) return false;
      if (filterAcceso !== "all" && space.permiteEstudiantes.toString() !== filterAcceso) return false;
      if (filterCapacidad !== "all") {
        if (filterCapacidad === "small" && space.capacidad > 20) return false;
        if (filterCapacidad === "medium" && (space.capacidad < 21 || space.capacidad > 60)) return false;
        if (filterCapacidad === "large" && space.capacidad <= 60) return false;
      }
      return true;
    });
  }, [spaces, filterEstado, filterAcceso, filterCapacidad]);

  const paginatedSpaces = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredSpaces.slice(start, end);
  }, [filteredSpaces, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredSpaces.length / itemsPerPage);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate("/reservations")}
              className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition-all"
              title="Volver"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestión de Espacios</h1>
              <p className="text-gray-500 mt-1">Control de aulas, laboratorios y áreas comunes institucionales.</p>
            </div>
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 bg-[#007A33] text-white px-5 py-2.5 rounded-[12px] font-medium hover:bg-[#006a2d] transition-all shadow-md"
          >
            <Plus className="w-5 h-5" />
            Registrar Nuevo Espacio
          </button>
        </div>

        {/* Filter Bar (One at a time) */}
        <div className="bg-white p-4 rounded-[12px] border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase">Disponibilidad</label>
              <select 
                value={filterEstado}
                onChange={(e) => handleFilterEstadoChange(e.target.value)}
                disabled={filterAcceso !== "all" || filterCapacidad !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todos los Estatus</option>
                <option value="Disponible">Disponible</option>
                <option value="Ocupado">Ocupado</option>
                <option value="Mantenimiento">Mantenimiento</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase">Acceso</label>
              <select 
                value={filterAcceso}
                onChange={(e) => handleFilterAccesoChange(e.target.value)}
                disabled={filterEstado !== "all" || filterCapacidad !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Cualquier Acceso</option>
                <option value="true">Permite Estudiantes</option>
                <option value="false">Solo Personal</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase">Capacidad</label>
              <select 
                value={filterCapacidad}
                onChange={(e) => handleFilterCapacidadChange(e.target.value)}
                disabled={filterEstado !== "all" || filterAcceso !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todas las Capacidades</option>
                <option value="small">Pequeño (1-20)</option>
                <option value="medium">Mediano (21-60)</option>
                <option value="large">Grande (+60)</option>
              </select>
            </div>
          </div>
          <button 
            onClick={handleClearFilters}
            className="p-2.5 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-[12px] hover:bg-gray-50 transition-colors"
            title="Limpiar Filtros"
          >
            <RefreshCcw className="w-5 h-5" />
          </button>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-[12px] border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Nombre</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Categoría</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Ubicación</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Capacidad</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Disponibilidad</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedSpaces.length > 0 ? (
                  paginatedSpaces.map((space) => (
                    <tr key={space.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-900">{space.nombre}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{space.tipo}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                          <MapPin className="w-3.5 h-3.5" />
                          {space.ubicacion}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-center font-medium">{space.capacidad}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          space.activo 
                            ? "bg-green-100 text-green-700" 
                            : "bg-red-100 text-red-700"
                        }`}>
                          {space.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          space.estadoUso === "Disponible" 
                            ? "bg-green-100 text-green-700" 
                            : space.estadoUso === "Ocupado"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-orange-100 text-orange-700"
                        }`}>
                          {space.estadoUso}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenModal(space, true)}
                            className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                            title="Visualizar"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => handleOpenModal(space, false)}
                            className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                            title="Editar"
                          >
                            <Edit3 className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => setHistorySpace(space)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all" 
                            title="Historial"
                          >
                            <HistoryIcon className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => handleToggleStatus(space)}
                            className={`p-1.5 rounded-md transition-all ${
                              space.activo 
                                ? "text-red-400 hover:text-red-600 hover:bg-red-50" 
                                : "text-green-400 hover:text-green-600 hover:bg-green-50"
                            }`}
                            title={space.activo ? "Desactivar" : "Activar"}
                          >
                            <Power className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <Inbox className="w-12 h-12 text-gray-200" />
                        <p className="text-gray-500 font-medium">
                          {spaces.length === 0 ? "No hay espacios registrados." : "No se encontraron resultados"}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredSpaces.length > 0 && (
            <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                Página <span className="font-semibold text-gray-900">{currentPage}</span> de <span className="font-semibold text-gray-900">{totalPages}</span>
              </span>
              <div className="flex items-center gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  className="p-1.5 border border-gray-200 rounded-[12px] text-gray-400 hover:bg-white hover:text-gray-600 disabled:opacity-50 transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button 
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="p-1.5 border border-gray-200 rounded-[12px] text-gray-400 hover:bg-white hover:text-gray-600 disabled:opacity-50 transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* Register/Modify/View Form Modal */}
      <AnimatePresence>
        {(isCreating || editingSpace) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsCreating(false); setEditingSpace(null); setIsViewMode(false); }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-[12px] shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h3 className="text-lg font-bold text-gray-900">
                  {isCreating ? "Registrar Nuevo Espacio" : isViewMode ? "Visualizar Espacio" : "Modificar Espacio"}
                </h3>
                <button onClick={() => { setIsCreating(false); setEditingSpace(null); setIsViewMode(false); }} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isViewMode) return;
                  const formData = new FormData(e.currentTarget);
                  handleSaveSpace({
                    nombre: formData.get("nombre") as string,
                    tipo: formData.get("tipo") as string,
                    ubicacion: formData.get("ubicacion") as string,
                    capacidad: parseInt(formData.get("capacidad") as string),
                    permiteEstudiantes: formData.get("permiteEstudiantes") === "on",
                    descripcion: formData.get("descripcion") as string,
                    estadoUso: formData.get("estadoUso") as any,
                  });
                }}
                className="p-6 space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Nombre del Espacio</label>
                    <input 
                      name="nombre"
                      type="text" 
                      required
                      disabled={isViewMode}
                      defaultValue={editingSpace?.nombre}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Categoría</label>
                    <select 
                      name="tipo"
                      required
                      disabled={isViewMode}
                      defaultValue={editingSpace?.tipo || "Aula"}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    >
                      <option>Aula</option>
                      <option>Laboratorio</option>
                      <option>Auditorio</option>
                      <option>Sala de Juntas</option>
                      <option>Área Deportiva</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Ubicación</label>
                    <input 
                      name="ubicacion"
                      type="text" 
                      required
                      disabled={isViewMode}
                      defaultValue={editingSpace?.ubicacion}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Capacidad</label>
                    <input 
                      name="capacidad"
                      type="number" 
                      min="1"
                      required
                      disabled={isViewMode}
                      defaultValue={editingSpace?.capacidad}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Disponibilidad</label>
                    <select 
                      name="estadoUso"
                      required
                      disabled={isViewMode}
                      defaultValue={editingSpace?.estadoUso || "Disponible"}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    >
                      <option>Disponible</option>
                      <option>Ocupado</option>
                      <option>Mantenimiento</option>
                    </select>
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Descripción</label>
                    <textarea 
                      name="descripcion"
                      rows={3}
                      disabled={isViewMode}
                      defaultValue={editingSpace?.descripcion}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none resize-none disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <input 
                      name="permiteEstudiantes"
                      id="permiteEstudiantes"
                      type="checkbox" 
                      disabled={isViewMode}
                      defaultChecked={editingSpace?.permiteEstudiantes}
                      className="w-4 h-4 text-[#007A33] border-gray-300 rounded focus:ring-[#007A33] disabled:opacity-50"
                    />
                    <label htmlFor="permiteEstudiantes" className="text-sm font-medium text-gray-700">
                      Permitir acceso a estudiantes
                    </label>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button 
                    type="button"
                    onClick={() => { setIsCreating(false); setEditingSpace(null); setIsViewMode(false); }}
                    className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {isViewMode ? "Cerrar" : "Cancelar"}
                  </button>
                  {!isViewMode && (
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-[#007A33] text-white text-sm font-bold rounded-[12px] hover:bg-[#006a2d] transition-all shadow-lg shadow-[#007A33]/20"
                    >
                      {editingSpace ? "Guardar Cambios" : "Registrar Espacio"}
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Status Toggle Protection Alert */}
      <AnimatePresence>
        {protectionAlert && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setProtectionAlert(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-[12px] shadow-2xl p-6 overflow-hidden"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-gray-900">Error: Conflicto de Reserva</h3>
                  <p className="text-gray-500 text-sm">
                    El espacio <span className="font-bold text-gray-700">{protectionAlert.nombre}</span> tiene una reserva aprobada en curso. No es posible cambiar el estado a Mantenimiento en este momento.
                  </p>
                </div>
                <button 
                  onClick={() => setProtectionAlert(null)}
                  className="w-full py-2.5 bg-gray-900 text-white rounded-[12px] font-bold hover:bg-gray-800 transition-all"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* History Slide-over */}
      <AnimatePresence>
        {historySpace && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHistorySpace(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-[12px] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
            >
              <div className="px-6 py-6 border-b border-gray-100 bg-gray-50/50">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold text-gray-900">Historial de Reservas</h2>
                  <button onClick={() => setHistorySpace(null)} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center gap-2 text-[#007A33]">
                  <Building2 className="w-4 h-4" />
                  <span className="text-sm font-semibold uppercase tracking-wider">{historySpace.nombre}</span>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                {historySpace.reservas.length > 0 ? (
                  <div className="space-y-6">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="pb-3 text-xs font-bold text-gray-400 uppercase">Usuario</th>
                          <th className="pb-3 text-xs font-bold text-gray-400 uppercase">Fecha</th>
                          <th className="pb-3 text-xs font-bold text-gray-400 uppercase">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {historySpace.reservas.slice(0, 10).map((reserva) => (
                          <tr key={reserva.id}>
                            <td className="py-4">
                              <p className="text-sm font-medium text-gray-900">{reserva.usuario}</p>
                            </td>
                            <td className="py-4 text-sm text-gray-500">{reserva.fecha}</td>
                            <td className="py-4">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                reserva.estado === "Aprobada" ? "bg-green-50 text-green-700" :
                                reserva.estado === "Finalizada" ? "bg-blue-50 text-blue-700" :
                                "bg-gray-100 text-gray-600"
                              }`}>
                                {reserva.estado}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                    <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center">
                      <Info className="w-6 h-6 text-gray-300" />
                    </div>
                    <p className="text-gray-500 text-sm">Este espacio no tiene registros de reservas previas.</p>
                  </div>
                )}
              </div>
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                <p className="text-[10px] text-gray-400 uppercase font-bold text-center">Últimos 10 Procesos</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {confirmDialog.isOpen && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-[12px] shadow-2xl overflow-hidden"
            >
              <div className="p-6 space-y-4">
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                    confirmDialog.isDanger ? "bg-red-50" : "bg-[#007A33]/10"
                  }`}>
                    <AlertTriangle className={`w-7 h-7 ${
                      confirmDialog.isDanger ? "text-red-500" : "text-[#007A33]"
                    }`} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-gray-900">{confirmDialog.title}</h3>
                    <p className="text-sm text-gray-500">{confirmDialog.message}</p>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
                    className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-[12px] font-bold hover:bg-gray-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={confirmDialog.onConfirm}
                    className={`flex-1 px-4 py-2.5 rounded-[12px] font-bold transition-all ${
                      confirmDialog.isDanger 
                        ? "bg-red-500 text-white hover:bg-red-600" 
                        : "bg-[#007A33] text-white hover:bg-[#006a2d] shadow-lg shadow-[#007A33]/20"
                    }`}
                  >
                    {confirmDialog.confirmText || "Confirmar"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}