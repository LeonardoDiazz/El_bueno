import React, { useState, useMemo } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  X, 
  Pencil, 
  Power, 
  Check, 
  XCircle,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Info,
  Package,
  MapPin,
  RefreshCcw,
  Inbox,
  Eye,
  ArrowLeft,
  ArrowRightLeft,
  History as HistoryIcon,
  AlertCircle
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

interface Equipment {
  id: string;
  numInventario: string;
  nombre: string;
  disponibilidad: "Cómputo" | "Audiovisual" | "Laboratorio"; // Renamed from categoria
  espacioAsociado: string;
  activo: boolean; // New field for "Estado"
  estatusDeUso: "Disponible" | "Préstamo" | "Mantenimiento"; // Renamed from estado
  permiteEstudiantes: boolean;
  descripcion: string;
  reservas: Reservation[];
}

// --- Mock Data ---

const INITIAL_EQUIPMENT: Equipment[] = [
  { 
    id: "1", 
    numInventario: "UTEZ-COMP-001", 
    nombre: "Laptop Dell Latitude 5420", 
    disponibilidad: "Cómputo",
    espacioAsociado: "Laboratorio de Computo 4", 
    activo: true,
    estatusDeUso: "Disponible",
    permiteEstudiantes: true,
    descripcion: "Core i7, 16GB RAM, 512GB SSD.",
    reservas: [
      { id: "15", usuario: "Ricardo Morales", fecha: "2026-03-10", estado: "Finalizada" },
      { id: "14", usuario: "Sandra Ortiz", fecha: "2026-03-08", estado: "Finalizada" },
      { id: "13", usuario: "Luis Ramírez", fecha: "2026-03-05", estado: "Finalizada" },
      { id: "12", usuario: "Carmen Torres", fecha: "2026-03-02", estado: "Finalizada" },
      { id: "11", usuario: "Pablo Méndez", fecha: "2026-02-28", estado: "Finalizada" },
      { id: "10", usuario: "Elena Castro", fecha: "2026-02-25", estado: "Finalizada" },
      { id: "9", usuario: "Jorge Navarro", fecha: "2026-02-22", estado: "Finalizada" },
      { id: "8", usuario: "Patricia Silva", fecha: "2026-02-18", estado: "Finalizada" },
      { id: "7", usuario: "Miguel Ángel Cruz", fecha: "2026-02-15", estado: "Finalizada" },
      { id: "6", usuario: "Sofía Reyes", fecha: "2026-02-12", estado: "Finalizada" },
      { id: "5", usuario: "Fernando Gutiérrez", fecha: "2026-02-08", estado: "Cancelada" },
      { id: "4", usuario: "Gabriela Jiménez", fecha: "2026-02-05", estado: "Finalizada" },
      { id: "3", usuario: "Diego Vargas", fecha: "2026-02-01", estado: "Finalizada" },
      { id: "2", usuario: "María López", fecha: "2026-01-28", estado: "Finalizada" },
      { id: "1", usuario: "Juan Pérez", fecha: "2026-01-25", estado: "Finalizada" }
    ]
  },
  { 
    id: "2", 
    numInventario: "UTEZ-AV-042", 
    nombre: "Proyector Epson PowerLite", 
    disponibilidad: "Audiovisual",
    espacioAsociado: "Auditorio Principal", 
    activo: true,
    estatusDeUso: "Préstamo",
    permiteEstudiantes: false,
    descripcion: "Proyector 4K con conectividad HDMI y Wireless.",
    reservas: [
      { id: "22", usuario: "Ing. Roberto García", fecha: "2026-03-12", estado: "Aprobada" },
      { id: "21", usuario: "Lic. Teresa Vega", fecha: "2026-03-09", estado: "Finalizada" },
      { id: "20", usuario: "Mtro. Carlos Domínguez", fecha: "2026-03-06", estado: "Finalizada" },
      { id: "19", usuario: "Dr. Alberto Mendoza", fecha: "2026-03-03", estado: "Finalizada" },
      { id: "18", usuario: "Ing. Claudia Flores", fecha: "2026-02-27", estado: "Finalizada" },
      { id: "17", usuario: "Lic. Raúl Pacheco", fecha: "2026-02-24", estado: "Finalizada" },
      { id: "16", usuario: "Dra. Ana Beltrán", fecha: "2026-02-20", estado: "Finalizada" },
      { id: "15", usuario: "Mtro. Javier Santos", fecha: "2026-02-17", estado: "Finalizada" },
      { id: "14", usuario: "Ing. María Luisa Ramos", fecha: "2026-02-13", estado: "Finalizada" },
      { id: "13", usuario: "Dr. Héctor Medina", fecha: "2026-02-10", estado: "Finalizada" },
      { id: "12", usuario: "Lic. Valeria Romero", fecha: "2026-02-06", estado: "Cancelada" },
      { id: "11", usuario: "Ing. Eduardo Peña", fecha: "2026-02-03", estado: "Finalizada" },
      { id: "10", usuario: "Mtro. Isabel Moreno", fecha: "2026-01-30", estado: "Finalizada" },
      { id: "9", usuario: "Dra. Beatriz Salazar", fecha: "2026-01-26", estado: "Finalizada" },
      { id: "8", usuario: "Ing. Francisco Luna", fecha: "2026-01-22", estado: "Finalizada" },
      { id: "7", usuario: "Lic. Lorena Ríos", fecha: "2026-01-18", estado: "Finalizada" },
      { id: "3", usuario: "Carlos Gómez", fecha: "2026-01-15", estado: "Finalizada" }
    ]
  },
  { 
    id: "3", 
    numInventario: "UTEZ-LAB-125", 
    nombre: "Microscopio Binocular", 
    disponibilidad: "Laboratorio",
    espacioAsociado: "Laboratorio de Química", 
    activo: false,
    estatusDeUso: "Mantenimiento",
    permiteEstudiantes: true,
    descripcion: "Microscopio con aumento de hasta 1000x.",
    reservas: []
  },
  { 
    id: "4", 
    numInventario: "UTEZ-COMP-088", 
    nombre: "PC Escritorio HP Pavilion", 
    disponibilidad: "Cómputo",
    espacioAsociado: "Biblioteca Central", 
    activo: true,
    estatusDeUso: "Disponible",
    permiteEstudiantes: true,
    descripcion: "Computadora de escritorio para consulta general.",
    reservas: [
      { id: "4", usuario: "Ana Martínez", fecha: "2023-10-04", estado: "Aprobada" }
    ]
  }
];

const MOCK_SPACES = [
  "Laboratorio de Computo 4",
  "Auditorio Principal",
  "Laboratorio de Química",
  "Biblioteca Central",
  "Sala de Juntas Rectoría",
  "Aula Magna 102",
  "Sin Asignar"
];

export default function EquipmentManagement() {
  const navigate = useNavigate();
  const [equipmentList, setEquipmentList] = useState<Equipment[]>(INITIAL_EQUIPMENT);
  
  // Filter States
  const [filterDisponibilidad, setFilterDisponibilidad] = useState<string>("all");
  const [filterEstatusUso, setFilterEstatusUso] = useState<string>("all");
  const [filterAcceso, setFilterAcceso] = useState<string>("all");

  // Selection states
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [associatingEquipment, setAssociatingEquipment] = useState<Equipment | null>(null);
  const [returnBlockAlert, setReturnBlockAlert] = useState<boolean>(false);
  const [historyEquipment, setHistoryEquipment] = useState<Equipment | null>(null);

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

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const handleFilterDisponibilidadChange = (val: string) => {
    setFilterDisponibilidad(val);
    setFilterEstatusUso("all");
    setFilterAcceso("all");
    setCurrentPage(1);
  };

  const handleFilterEstatusChange = (val: string) => {
    setFilterEstatusUso(val);
    setFilterDisponibilidad("all");
    setFilterAcceso("all");
    setCurrentPage(1);
  };

  const handleFilterAccesoChange = (val: string) => {
    setFilterAcceso(val);
    setFilterDisponibilidad("all");
    setFilterEstatusUso("all");
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilterDisponibilidad("all");
    setFilterEstatusUso("all");
    setFilterAcceso("all");
    setCurrentPage(1);
  };

  const filteredEquipment = useMemo(() => {
    return equipmentList.filter(item => {
      if (filterDisponibilidad !== "all" && item.disponibilidad !== filterDisponibilidad) return false;
      if (filterEstatusUso !== "all" && item.estatusDeUso !== filterEstatusUso) return false;
      if (filterAcceso !== "all") {
        const wantsEstudiantes = filterAcceso === "true";
        if (item.permiteEstudiantes !== wantsEstudiantes) return false;
      }
      return true;
    });
  }, [equipmentList, filterDisponibilidad, filterEstatusUso, filterAcceso]);

  const totalPages = Math.ceil(filteredEquipment.length / itemsPerPage);
  const paginatedEquipment = filteredEquipment.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleToggleActive = (item: Equipment) => {
    const action = item.activo ? "desactivar" : "activar";
    setConfirmDialog({
      isOpen: true,
      title: `${action === "desactivar" ? "Desactivar" : "Activar"} Equipo`,
      message: `¿Está seguro que desea ${action} el equipo "${item.nombre}" (${item.numInventario})?`,
      isDanger: item.activo,
      confirmText: action === "desactivar" ? "Desactivar" : "Activar",
      onConfirm: () => {
        setEquipmentList(prev => prev.map(e => e.id === item.id ? { ...e, activo: !e.activo } : e));
        toast.success(`Equipo ${action === "desactivar" ? "desactivado" : "activado"} correctamente.`);
        setConfirmDialog({ ...confirmDialog, isOpen: false });
      }
    });
  };

  const handleToggleEstatusUso = (item: Equipment) => {
    if (item.estatusDeUso === "Préstamo") {
      setReturnBlockAlert(true);
      return;
    }
    setEquipmentList(prev => prev.map(e => {
      if (e.id === item.id) {
        const newStatus = e.estatusDeUso === "Disponible" ? "Mantenimiento" : "Disponible";
        return { ...e, estatusDeUso: newStatus as any };
      }
      return e;
    }));
    toast.success("Estatus de uso actualizado.");
  };

  const handleSaveEquipment = (formData: Partial<Equipment>) => {
    if (editingEquipment) {
      setConfirmDialog({
        isOpen: true,
        title: "Guardar Cambios",
        message: `¿Está seguro que desea guardar los cambios realizados al equipo "${editingEquipment.nombre}"?`,
        confirmText: "Guardar",
        onConfirm: () => {
          setEquipmentList(prev => prev.map(e => e.id === editingEquipment.id ? { ...e, ...formData } : e));
          toast.success("Equipo actualizado correctamente.");
          setEditingEquipment(null);
          setIsViewMode(false);
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        }
      });
    } else {
      setConfirmDialog({
        isOpen: true,
        title: "Registrar Nuevo Equipo",
        message: `¿Está seguro que desea registrar el nuevo equipo "${formData.nombre}"?`,
        confirmText: "Registrar",
        onConfirm: () => {
          const newEquipment: Equipment = {
            id: Math.random().toString(36).substr(2, 9),
            numInventario: formData.numInventario || "",
            nombre: formData.nombre || "",
            disponibilidad: (formData.disponibilidad as any) || "Cómputo",
            espacioAsociado: "Sin Asignar",
            activo: true,
            estatusDeUso: "Disponible",
            permiteEstudiantes: formData.permiteEstudiantes || false,
            descripcion: formData.descripcion || "",
            reservas: []
          };
          setEquipmentList(prev => [newEquipment, ...prev]);
          toast.success("Nuevo equipo registrado correctamente.");
          setIsCreating(false);
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        }
      });
    }
  };

  const handleOpenModal = (item: Equipment, viewMode: boolean) => {
    setEditingEquipment(item);
    setIsViewMode(viewMode);
  };

  const handleAssociateSpace = (spaceName: string) => {
    if (associatingEquipment) {
      setEquipmentList(prev => prev.map(e => 
        e.id === associatingEquipment.id ? { ...e, espacioAsociado: spaceName } : e
      ));
      toast.success(`Equipo asociado a ${spaceName} correctamente.`);
      setAssociatingEquipment(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate("/")}
              className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition-all"
              title="Volver"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Inventario</h1>
              <p className="text-gray-500 mt-1">Gestión integral de dispositivos tecnológicos y herramientas de laboratorio.</p>
            </div>
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 bg-[#007A33] text-white px-5 py-2.5 rounded-[12px] font-medium hover:bg-[#006a2d] transition-all shadow-md"
          >
            <Plus className="w-5 h-5" />
            Registrar Nuevo Equipo
          </button>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-[12px] border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tipo</label>
              <select 
                value={filterDisponibilidad}
                onChange={(e) => handleFilterDisponibilidadChange(e.target.value)}
                disabled={filterEstatusUso !== "all" || filterAcceso !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todas las Categorías</option>
                <option value="Cómputo">Cómputo</option>
                <option value="Audiovisual">Audiovisual</option>
                <option value="Laboratorio">Laboratorio</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Disponibilidad</label>
              <select 
                value={filterEstatusUso}
                onChange={(e) => handleFilterEstatusChange(e.target.value)}
                disabled={filterDisponibilidad !== "all" || filterAcceso !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todos los Estatus</option>
                <option value="Disponible">Disponible</option>
                <option value="Préstamo">Préstamo</option>
                <option value="Mantenimiento">Mantenimiento</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Acceso</label>
              <select 
                value={filterAcceso}
                onChange={(e) => handleFilterAccesoChange(e.target.value)}
                disabled={filterDisponibilidad !== "all" || filterEstatusUso !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Cualquier Acceso</option>
                <option value="true">Permite Estudiantes</option>
                <option value="false">Solo Personal</option>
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
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"><span className="font-bold">Categoría</span></th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Disponibilidad</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedEquipment.length > 0 ? (
                  paginatedEquipment.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-900">{item.nombre}</span>
                          <span className="text-[11px] font-bold text-[#007A33] uppercase">{item.numInventario}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{item.disponibilidad}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          item.activo 
                            ? "bg-green-100 text-green-700" 
                            : "bg-red-100 text-red-700"
                        }`}>
                          {item.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          item.estatusDeUso === "Disponible" 
                            ? "bg-green-100 text-green-700" 
                            : item.estatusDeUso === "Préstamo"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-orange-100 text-orange-700"
                        }`}>
                          {item.estatusDeUso}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenModal(item, true)}
                            className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                            title="Visualizar"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => handleOpenModal(item, false)}
                            className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                            title="Editar"
                          >
                            <Pencil className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => setAssociatingEquipment(item)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all" 
                            title="Asociar Espacio"
                          >
                            <ArrowRightLeft className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => setHistoryEquipment(item)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all" 
                            title="Historial"
                          >
                            <HistoryIcon className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => handleToggleActive(item)}
                            className={`p-1.5 rounded-md transition-all ${
                              item.activo 
                                ? "text-red-400 hover:text-red-600 hover:bg-red-50" 
                                : "text-green-400 hover:text-green-600 hover:bg-green-50"
                            }`}
                            title={item.activo ? "Desactivar" : "Activar"}
                          >
                            <Power className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <Inbox className="w-12 h-12 text-gray-200" />
                        <p className="text-gray-500 font-medium">No se encontraron equipos registrados.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredEquipment.length > 0 && (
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

      <AnimatePresence>
        {(isCreating || editingEquipment) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsCreating(false); setEditingEquipment(null); setIsViewMode(false); }}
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
                  {isCreating ? "Registrar Nuevo Equipo" : isViewMode ? "Visualizar Equipo" : "Modificar Equipo"}
                </h3>
                <button onClick={() => { setIsCreating(false); setEditingEquipment(null); setIsViewMode(false); }} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isViewMode) return;
                  const formData = new FormData(e.currentTarget);
                  handleSaveEquipment({
                    numInventario: formData.get("numInventario") as string,
                    nombre: formData.get("nombre") as string,
                    disponibilidad: formData.get("disponibilidad") as any,
                    permiteEstudiantes: formData.get("permiteEstudiantes") === "on",
                    descripcion: formData.get("descripcion") as string,
                  });
                }}
                className="p-6 space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Número de Inventario</label>
                    <input 
                      name="numInventario"
                      type="text" 
                      required
                      disabled={isViewMode}
                      defaultValue={editingEquipment?.numInventario}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Nombre del Equipo</label>
                    <input 
                      name="nombre"
                      type="text" 
                      required
                      disabled={isViewMode}
                      defaultValue={editingEquipment?.nombre}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Tipo</label>
                    <select 
                      name="disponibilidad"
                      required
                      disabled={isViewMode}
                      defaultValue={editingEquipment?.disponibilidad || "Cómputo"}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50"
                    >
                      <option value="Cómputo">Cómputo</option>
                      <option value="Audiovisual">Audiovisual</option>
                      <option value="Laboratorio">Laboratorio</option>
                    </select>
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Descripción</label>
                    <textarea 
                      name="descripcion"
                      rows={3}
                      disabled={isViewMode}
                      defaultValue={editingEquipment?.descripcion}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none resize-none disabled:bg-gray-50"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <input 
                      name="permiteEstudiantes"
                      id="permiteEstudiantes"
                      type="checkbox" 
                      disabled={isViewMode}
                      defaultChecked={editingEquipment?.permiteEstudiantes}
                      className="w-4 h-4 text-[#007A33] border-gray-300 rounded focus:ring-[#007A33]"
                    />
                    <label htmlFor="permiteEstudiantes" className="text-sm font-medium text-gray-700">
                      Permitir acceso a estudiantes
                    </label>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button 
                    type="button"
                    onClick={() => { setIsCreating(false); setEditingEquipment(null); setIsViewMode(false); }}
                    className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {isViewMode ? "Cerrar" : "Cancelar"}
                  </button>
                  {!isViewMode && (
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-[#007A33] text-white text-sm font-bold rounded-[12px] hover:bg-[#006a2d] transition-all shadow-lg shadow-[#007A33]/20"
                    >
                      {editingEquipment ? "Guardar Cambios" : "Registrar Equipo"}
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Association Modal */}
      <AnimatePresence>
        {associatingEquipment && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAssociatingEquipment(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-[12px] shadow-2xl p-6 overflow-hidden"
            >
              <div className="space-y-4 text-center">
                <div className="w-14 h-14 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto">
                  <ArrowRightLeft className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Asociar equipo a espacio</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Selecciona el espacio donde se encuentra físicamente el equipo <span className="font-bold text-gray-700">{associatingEquipment.numInventario}</span>.
                  </p>
                </div>
                <div className="text-left space-y-1.5 mt-4">
                  <label className="text-xs font-bold text-gray-400 uppercase">Seleccionar Espacio</label>
                  <select 
                    className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                    onChange={(e) => handleAssociateSpace(e.target.value)}
                    defaultValue=""
                  >
                    <option value="" disabled>Elegir un espacio...</option>
                    {MOCK_SPACES.map(space => (
                      <option key={space} value={space}>{space}</option>
                    ))}
                  </select>
                </div>
                <button 
                  onClick={() => setAssociatingEquipment(null)}
                  className="w-full py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors pt-2"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Block Alert */}
      <AnimatePresence>
        {returnBlockAlert && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReturnBlockAlert(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-[12px] shadow-2xl p-6 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Error: Préstamo Activo</h3>
              <p className="text-gray-500 text-sm mb-6">
                No se puede cambiar el estado hasta registrar la devolución del equipo.
              </p>
              <button 
                onClick={() => setReturnBlockAlert(false)}
                className="w-full py-2.5 bg-gray-900 text-white rounded-[12px] font-bold hover:bg-gray-800 transition-all shadow-lg"
              >
                Entendido
              </button>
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

      {/* History Slide-over */}
      <AnimatePresence>
        {historyEquipment && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHistoryEquipment(null)}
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
                  <h2 className="text-xl font-bold text-gray-900">Historial de Préstamos</h2>
                  <button onClick={() => setHistoryEquipment(null)} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center gap-2 text-[#007A33]">
                  <Package className="w-4 h-4" />
                  <span className="text-sm font-semibold uppercase tracking-wider">{historyEquipment.nombre}</span>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                {historyEquipment.reservas.length > 0 ? (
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
                        {historyEquipment.reservas.slice(0, 10).map((reserva) => (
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
                    <p className="text-gray-500 text-sm">Este equipo no tiene registros de préstamos previos.</p>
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
    </DashboardLayout>
  );
}