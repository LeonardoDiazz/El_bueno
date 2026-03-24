import React, { useState, useMemo } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  X, 
  Pencil, 
  Power, 
  RefreshCcw,
  Inbox,
  AlertCircle,
  CheckCircle2,
  Building2,
  Package,
  ChevronLeft,
  ChevronRight,
  Eye,
  ArrowLeft,
  CheckCheck,
  User as UserIcon,
  Calendar as CalendarIcon,
  Clock,
  ArrowRightLeft,
  CornerDownLeft,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { DashboardLayout } from "../components/DashboardLayout";
import { useNavigate } from "react-router";

// --- Types ---

type ReservationStatus = "Pendiente" | "Aprobada" | "Rechazada" | "Cancelada" | "En préstamo" | "Devuelta";

interface ReservationRequest {
  id: string;
  recurso: string;
  disponibilidad: "Espacio" | "Equipo"; // Renamed from tipoSolicitud
  solicitante: string;
  activo: boolean; // New field for "Estado"
  estatusDeSolicitud: ReservationStatus; // Renamed from estado
  fechaInicio: string;
  horaInicio: string;
  fechaDevolucion: string;
  horaDevolucion: string;
  proposito: string;
  motivoRechazo?: string;
}

// --- Mock Data ---

const INITIAL_REQUESTS: ReservationRequest[] = [
  {
    id: "REQ-001",
    recurso: "Auditorio Principal",
    disponibilidad: "Espacio",
    solicitante: "Ing. Ricardo Sosa",
    activo: true,
    estatusDeSolicitud: "Pendiente",
    fechaInicio: "2026-03-15",
    horaInicio: "09:00",
    fechaDevolucion: "2026-03-15",
    horaDevolucion: "11:00",
    proposito: "Conferencia de Ciberseguridad"
  },
  {
    id: "REQ-002",
    recurso: "Laptop Dell Latitude 5420",
    disponibilidad: "Equipo",
    solicitante: "Shanny Ramos",
    activo: true,
    estatusDeSolicitud: "En préstamo",
    fechaInicio: "2026-03-12",
    horaInicio: "12:00",
    fechaDevolucion: "2026-03-12",
    horaDevolucion: "15:00",
    proposito: "Exposición de Proyecto Integrador"
  },
  {
    id: "REQ-003",
    recurso: "Sala de Juntas Rectoría",
    disponibilidad: "Espacio",
    solicitante: "Dra. Elena Martinez",
    activo: false,
    estatusDeSolicitud: "Rechazada",
    fechaInicio: "2026-03-10",
    horaInicio: "10:00",
    fechaDevolucion: "2026-03-10",
    horaDevolucion: "12:00",
    proposito: "Reunión de Academia",
    motivoRechazo: "Espacio no disponible por mantenimiento."
  },
  {
    id: "REQ-004",
    recurso: "Proyector Epson PowerLite",
    disponibilidad: "Equipo",
    solicitante: "Mtro. Pablo Cuevas",
    activo: true,
    estatusDeSolicitud: "Devuelta",
    fechaInicio: "2026-03-08",
    horaInicio: "08:00",
    fechaDevolucion: "2026-03-08",
    horaDevolucion: "10:00",
    proposito: "Clase Magistral"
  }
];

export default function ReservationManagement() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ReservationRequest[]>(INITIAL_REQUESTS);
  
  // Filters
  const [filterEstatus, setFilterEstatus] = useState<string>("all");
  const [filterDisponibilidad, setFilterDisponibilidad] = useState<string>("all");
  const [filterUsuario, setFilterUsuario] = useState("");

  // UI States
  const [editingRequest, setEditingRequest] = useState<ReservationRequest | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [creationType, setCreationType] = useState<"Espacio" | "Equipo" | null>(null);
  
  const [decidingRequest, setDecidingRequest] = useState<ReservationRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectReasonModal, setShowRejectReasonModal] = useState(false);

  // Return/Devolución States
  const [returningRequest, setReturningRequest] = useState<ReservationRequest | null>(null);

  // View Rejection Reason Modal State
  const [viewRejectionRequest, setViewRejectionRequest] = useState<ReservationRequest | null>(null);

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

  const handleFilterChange = (setter: (v: string) => void, val: string) => {
    setFilterEstatus("all");
    setFilterDisponibilidad("all");
    setFilterUsuario("");
    setter(val);
    setCurrentPage(1);
  };

  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      if (filterEstatus !== "all" && req.estatusDeSolicitud !== filterEstatus) return false;
      if (filterDisponibilidad !== "all" && req.disponibilidad !== filterDisponibilidad) return false;
      if (filterUsuario && !req.solicitante.toLowerCase().includes(filterUsuario.toLowerCase())) return false;
      return true;
    });
  }, [requests, filterEstatus, filterDisponibilidad, filterUsuario]);

  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const paginatedRequests = filteredRequests.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleToggleActive = (req: ReservationRequest) => {
    setRequests(prev => prev.map(r => r.id === req.id ? { ...r, activo: !r.activo } : r));
    toast.success(`Estado de la reserva actualizado: ${!req.activo ? 'Activo' : 'Inactivo'}`);
  };

  const handleAdminDecision = (status: ReservationStatus) => {
    if (status === "Rechazada") {
      setShowRejectReasonModal(true);
      return;
    }
    
    if (decidingRequest) {
      setRequests(prev => prev.map(r => 
        r.id === decidingRequest.id 
          ? { ...r, estatusDeSolicitud: status } 
          : r
      ));
      toast.success(`Solicitud ${status.toLowerCase()} correctamente.`);
      setDecidingRequest(null);
      setRejectReason("");
    }
  };

  const handleRejectWithReason = () => {
    if (!rejectReason.trim()) {
      toast.error("Debe proporcionar un motivo de rechazo.");
      return;
    }

    if (decidingRequest) {
      setRequests(prev => prev.map(r => 
        r.id === decidingRequest.id 
          ? { ...r, estatusDeSolicitud: "Rechazada", motivoRechazo: rejectReason } 
          : r
      ));
      toast.success("Solicitud rechazada correctamente.");
      setDecidingRequest(null);
      setRejectReason("");
      setShowRejectReasonModal(false);
    }
  };

  const handleSaveRequest = (formData: Partial<ReservationRequest>) => {
    if (editingRequest) {
      setRequests(prev => prev.map(r => r.id === editingRequest.id ? { ...r, ...formData } : r));
      toast.success("Solicitud actualizada correctamente.");
      setEditingRequest(null);
      setIsViewMode(false);
    } else {
      const newReq: ReservationRequest = {
        id: `REQ-${Math.floor(Math.random() * 1000)}`,
        recurso: formData.recurso || "",
        disponibilidad: creationType || "Espacio",
        solicitante: "Usuario Demo",
        activo: true,
        estatusDeSolicitud: "Pendiente",
        fechaInicio: formData.fechaInicio || "",
        horaInicio: formData.horaInicio || "",
        fechaDevolucion: formData.fechaDevolucion || "",
        horaDevolucion: formData.horaDevolucion || "",
        proposito: formData.proposito || ""
      };
      setRequests(prev => [newReq, ...prev]);
      toast.success("Solicitud registrada correctamente.");
      setIsCreating(false);
      setCreationType(null);
    }
  };

  const handleOpenModal = (req: ReservationRequest, viewMode: boolean) => {
    setEditingRequest(req);
    setIsViewMode(viewMode);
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
              <h1 className="text-2xl font-bold text-gray-900">Reservas</h1>
              <p className="text-gray-500 mt-1">Control de solicitudes de espacios físicos y equipamiento institucional.</p>
            </div>
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 bg-[#007A33] text-white px-5 py-2.5 rounded-[12px] font-medium hover:bg-[#006a2d] transition-all shadow-md"
          >
            <Plus className="w-5 h-5" />
            Nueva Solicitud
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-[12px] border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Estatus de Solicitud</label>
              <select 
                value={filterEstatus}
                onChange={(e) => handleFilterChange(setFilterEstatus, e.target.value)}
                disabled={filterDisponibilidad !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todos los Estatus</option>
                <option value="Pendiente">Pendiente</option>
                <option value="Aprobada">Aprobada</option>
                <option value="Rechazada">Rechazada</option>
                <option value="En préstamo">En préstamo</option>
                <option value="Devuelta">Devuelta</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Disponibilidad</label>
              <select 
                value={filterDisponibilidad}
                onChange={(e) => handleFilterChange(setFilterDisponibilidad, e.target.value)}
                disabled={filterEstatus !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todos los Tipos</option>
                <option value="Espacio">Espacio</option>
                <option value="Equipo">Equipo</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Solicitante</label>
              <input 
                type="text"
                placeholder="Nombre del usuario..."
                value={filterUsuario}
                onChange={(e) => setFilterUsuario(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
              />
            </div>
          </div>
          <button 
            onClick={() => { setFilterEstatus("all"); setFilterDisponibilidad("all"); setFilterUsuario(""); }}
            className="p-2.5 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-[12px] hover:bg-gray-50 transition-colors"
            title="Limpiar Filtros"
          >
            <RefreshCcw className="w-5 h-5" />
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-[12px] border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Solicitante</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"><span className="font-bold">categoria</span></th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Estatus de Solicitud</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedRequests.length > 0 ? (
                  paginatedRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-900">{req.solicitante}</span>
                          <span className="text-[11px] font-bold text-gray-400 uppercase">{req.recurso}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                          req.disponibilidad === "Espacio" ? "bg-purple-50 text-purple-600" : "bg-blue-50 text-blue-600"
                        }`}>
                          {req.disponibilidad === "Espacio" ? <Building2 className="w-2.5 h-2.5" /> : <Package className="w-2.5 h-2.5" />}
                          {req.disponibilidad}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          req.activo 
                            ? "bg-green-100 text-green-700" 
                            : "bg-red-100 text-red-700"
                        }`}>
                          {req.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          req.estatusDeSolicitud === "Pendiente" ? "bg-yellow-100 text-yellow-700" :
                          req.estatusDeSolicitud === "Aprobada" ? "bg-green-100 text-green-700" :
                          req.estatusDeSolicitud === "Rechazada" || req.estatusDeSolicitud === "Cancelada" ? "bg-red-100 text-red-700" :
                          req.estatusDeSolicitud === "En préstamo" ? "bg-blue-100 text-blue-700" :
                          "bg-[#007A33]/10 text-[#007A33]"
                        }`}>
                          {req.estatusDeSolicitud}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenModal(req, true)}
                            className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                            title="Visualizar"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          {req.estatusDeSolicitud === "Pendiente" && (
                            <button 
                              onClick={() => setDecidingRequest(req)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-all" 
                              title="Decidir"
                            >
                              <CheckCheck className="w-4.5 h-4.5" />
                            </button>
                          )}
                          {req.estatusDeSolicitud === "Rechazada" && req.motivoRechazo && (
                            <button 
                              onClick={() => setViewRejectionRequest(req)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-all" 
                              title="Ver Motivo de Rechazo"
                            >
                              <AlertCircle className="w-4.5 h-4.5" />
                            </button>
                          )}
                          {req.estatusDeSolicitud === "En préstamo" && req.disponibilidad === "Equipo" && (
                            <button 
                              onClick={() => setReturningRequest(req)}
                              className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-md transition-all" 
                              title="Registrar Devolución"
                            >
                              <CornerDownLeft className="w-4.5 h-4.5" />
                            </button>
                          )}
                          <button 
                            onClick={() => handleToggleActive(req)}
                            className={`p-1.5 rounded-md transition-all ${
                              req.activo 
                                ? "text-red-400 hover:text-red-600 hover:bg-red-50" 
                                : "text-green-400 hover:text-green-600 hover:bg-green-50"
                            }`}
                            title={req.activo ? "Desactivar" : "Activar"}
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
                        <p className="text-gray-500 font-medium">No se encontraron solicitudes.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredRequests.length > 0 && (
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

      {/* Decision Modal */}
      <AnimatePresence>
        {decidingRequest && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDecidingRequest(null)} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-md bg-white rounded-[12px] shadow-2xl p-6 overflow-hidden">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Decidir Solicitud</h3>
              <p className="text-sm text-gray-500 mb-6">¿Deseas aprobar o rechazar la solicitud de <span className="font-bold">{decidingRequest.solicitante}</span> para <span className="font-bold">{decidingRequest.recurso}</span>?</p>
              
              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <button 
                    onClick={() => handleAdminDecision("Aprobada")}
                    className="w-full py-2.5 bg-[#007A33] text-white rounded-[12px] font-bold hover:bg-[#006a2d] transition-all shadow-lg shadow-[#007A33]/20 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Aprobar Solicitud
                  </button>
                  <button 
                    onClick={() => handleAdminDecision("Rechazada")}
                    className="w-full py-2.5 bg-red-600 text-white rounded-[12px] font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20 flex items-center justify-center gap-2"
                  >
                    <X className="w-5 h-5" />
                    Rechazar Solicitud
                  </button>
                </div>
                {decidingRequest.estatusDeSolicitud === "Rechazada" && (
                   <textarea 
                    placeholder="Motivo del rechazo..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-red-500/20 outline-none resize-none"
                    rows={3}
                   />
                )}
              </div>
              <button 
                onClick={() => setDecidingRequest(null)}
                className="w-full mt-4 py-2 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
              >
                Cerrar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Creation/View/Edit Modal */}
      <AnimatePresence>
        {(isCreating || editingRequest) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setIsCreating(false); setEditingRequest(null); setIsViewMode(false); setCreationType(null); }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-2xl bg-white rounded-[12px] shadow-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h3 className="text-lg font-bold text-gray-900">
                  {isCreating ? "Nueva Solicitud" : isViewMode ? "Visualizar Solicitud" : "Modificar Solicitud"}
                </h3>
                <button onClick={() => { setIsCreating(false); setEditingRequest(null); setIsViewMode(false); setCreationType(null); }} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isViewMode) return;
                  const formData = new FormData(e.currentTarget);
                  handleSaveRequest({
                    recurso: formData.get("recurso") as string,
                    fechaInicio: formData.get("fechaInicio") as string,
                    horaInicio: formData.get("horaInicio") as string,
                    fechaDevolucion: formData.get("fechaDevolucion") as string,
                    horaDevolucion: formData.get("horaDevolucion") as string,
                    proposito: formData.get("proposito") as string,
                  });
                }}
                className="p-6 space-y-6"
              >
                {!isCreating || creationType ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-1 md:col-span-2 space-y-1.5">
                      <label className="text-sm font-bold text-gray-700">Recurso</label>
                      <input 
                        name="recurso"
                        required
                        disabled={isViewMode || !isCreating}
                        defaultValue={editingRequest?.recurso}
                        placeholder="Ej: Auditorio Principal"
                        className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-gray-700">Fecha Inicio</label>
                      <input name="fechaInicio" type="date" required disabled={isViewMode} defaultValue={editingRequest?.fechaInicio} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-gray-700">Hora Inicio</label>
                      <input name="horaInicio" type="time" required disabled={isViewMode} defaultValue={editingRequest?.horaInicio} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-gray-700">Fecha Devolución</label>
                      <input name="fechaDevolucion" type="date" required disabled={isViewMode} defaultValue={editingRequest?.fechaDevolucion} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-gray-700">Hora Devolución</label>
                      <input name="horaDevolucion" type="time" required disabled={isViewMode} defaultValue={editingRequest?.horaDevolucion} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50" />
                    </div>
                    <div className="col-span-1 md:col-span-2 space-y-1.5">
                      <label className="text-sm font-bold text-gray-700">Propósito</label>
                      <textarea name="proposito" rows={3} disabled={isViewMode} defaultValue={editingRequest?.proposito} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none resize-none disabled:bg-gray-50" />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <button type="button" onClick={() => setCreationType("Espacio")} className="flex flex-col items-center gap-4 p-8 rounded-[12px] border-2 border-gray-100 hover:border-[#007A33] hover:bg-[#007A33]/5 transition-all group">
                      <Building2 className="w-12 h-12 text-gray-300 group-hover:text-[#007A33]" />
                      <span className="font-bold text-gray-700 group-hover:text-[#007A33]">Reservar Espacio</span>
                    </button>
                    <button type="button" onClick={() => setCreationType("Equipo")} className="flex flex-col items-center gap-4 p-8 rounded-[12px] border-2 border-gray-100 hover:border-[#007A33] hover:bg-[#007A33]/5 transition-all group">
                      <Package className="w-12 h-12 text-gray-300 group-hover:text-[#007A33]" />
                      <span className="font-bold text-gray-700 group-hover:text-[#007A33]">Solicitar Equipo</span>
                    </button>
                  </div>
                )}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button 
                    type="button"
                    onClick={() => { setIsCreating(false); setEditingRequest(null); setIsViewMode(false); setCreationType(null); }}
                    className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {isViewMode ? "Cerrar" : "Cancelar"}
                  </button>
                  {!isViewMode && (isCreating && creationType || !isCreating) && (
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-[#007A33] text-white text-sm font-bold rounded-[12px] hover:bg-[#006a2d] transition-all shadow-lg shadow-[#007A33]/20"
                    >
                      {editingRequest ? "Guardar Cambios" : "Registrar Solicitud"}
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Return/Devolución Modal */}
      <AnimatePresence>
        {returningRequest && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReturningRequest(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-[12px] shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 bg-orange-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                      <CornerDownLeft className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Registrar Devolución</h3>
                      <p className="text-xs text-gray-500">Complete todos los campos requeridos</p>
                    </div>
                  </div>
                  <button onClick={() => setReturningRequest(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const estadoEquipo = formData.get("estadoEquipo") as string;
                  const fechaDevolucionReal = formData.get("fechaDevolucionReal") as string;
                  const horaDevolucionReal = formData.get("horaDevolucionReal") as string;
                  const observaciones = formData.get("observaciones") as string;
                  const numInventario = formData.get("numInventario") as string;

                  setConfirmDialog({
                    isOpen: true,
                    title: "Confirmar Devolución",
                    message: `¿Está seguro que desea registrar la devolución del equipo "${returningRequest.recurso}"?${estadoEquipo === "Mal estado" ? " El equipo se marcará como inactivo y en mantenimiento." : ""}`,
                    confirmText: "Registrar Devolución",
                    isDanger: estadoEquipo === "Mal estado",
                    onConfirm: () => {
                      // Actualizar la reserva a "Devuelta"
                      setRequests(prev => prev.map(r => 
                        r.id === returningRequest.id 
                          ? { ...r, estatusDeSolicitud: "Devuelta" } 
                          : r
                      ));
                      
                      // Aquí se actualizaría el equipo en el inventario
                      // Para este ejemplo, solo mostramos el mensaje de éxito
                      toast.success(`Devolución registrada correctamente. Equipo: ${estadoEquipo}.`);
                      setReturningRequest(null);
                      setConfirmDialog({ ...confirmDialog, isOpen: false });
                    }
                  });
                }}
                className="p-6 space-y-6"
              >
                {/* Info de equipo */}
                <div className="bg-gray-50 p-4 rounded-[12px] space-y-2 border border-gray-200">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#007A33]" />
                    <span className="text-xs font-bold text-gray-400 uppercase">Información del Equipo</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div>
                      <p className="text-xs text-gray-500">Nombre del Equipo</p>
                      <p className="text-sm font-bold text-gray-900">{returningRequest.recurso}</p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500">Número de Inventario *</label>
                      <input 
                        name="numInventario"
                        type="text"
                        required
                        placeholder="Ej: UTEZ-COMP-001"
                        className="w-full px-3 py-2 mt-1 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                      />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-200 mt-2">
                    <div className="flex items-center gap-2 text-gray-600">
                      <UserIcon className="w-3.5 h-3.5" />
                      <span className="text-xs"><span className="font-bold">Solicitante:</span> {returningRequest.solicitante}</span>
                    </div>
                  </div>
                </div>

                {/* Formulario de devolución */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Día de Devolución *</label>
                    <input 
                      name="fechaDevolucionReal"
                      type="date"
                      required
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Hora de Entrega *</label>
                    <input 
                      name="horaDevolucionReal"
                      type="time"
                      required
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                    />
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Estado del Equipo *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-[12px] cursor-pointer hover:border-[#007A33] transition-all has-[:checked]:border-[#007A33] has-[:checked]:bg-[#007A33]/5">
                        <input 
                          type="radio"
                          name="estadoEquipo"
                          value="Buen estado"
                          required
                          className="w-4 h-4 text-[#007A33] border-gray-300 focus:ring-[#007A33]"
                        />
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                          <span className="text-sm font-bold text-gray-700">Buen Estado</span>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-[12px] cursor-pointer hover:border-red-500 transition-all has-[:checked]:border-red-500 has-[:checked]:bg-red-50">
                        <input 
                          type="radio"
                          name="estadoEquipo"
                          value="Mal estado"
                          required
                          className="w-4 h-4 text-red-500 border-gray-300 focus:ring-red-500"
                        />
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-red-600" />
                          <span className="text-sm font-bold text-gray-700">Mal Estado</span>
                        </div>
                      </label>
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Observaciones *</label>
                    <textarea 
                      name="observaciones"
                      rows={4}
                      required
                      placeholder="Describa el estado del equipo, daños, o cualquier nota relevante..."
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button 
                    type="button"
                    onClick={() => setReturningRequest(null)}
                    className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-orange-600 text-white text-sm font-bold rounded-[12px] hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20 flex items-center gap-2"
                  >
                    <CornerDownLeft className="w-4 h-4" />
                    Registrar Devolución
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {confirmDialog.isOpen && (
          <div className="fixed inset-0 z-[140] flex items-center justify-center p-4">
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

      {/* Reject Reason Modal */}
      <AnimatePresence>
        {showRejectReasonModal && decidingRequest && (
          <div className="fixed inset-0 z-[125] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRejectReasonModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-[12px] shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 bg-red-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Motivo del Rechazo</h3>
                      <p className="text-xs text-gray-500">Proporcione una razón detallada</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowRejectReasonModal(false)} 
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-gray-50 p-4 rounded-[12px] border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Solicitud</p>
                  <p className="text-sm font-bold text-gray-900">{decidingRequest.recurso}</p>
                  <p className="text-xs text-gray-500 mt-2">Solicitante</p>
                  <p className="text-sm font-bold text-gray-900">{decidingRequest.solicitante}</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-gray-700">Motivo del Rechazo *</label>
                  <textarea 
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Explique detalladamente por qué se rechaza esta solicitud..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-red-500/20 outline-none resize-none"
                    rows={5}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button 
                    onClick={() => {
                      setShowRejectReasonModal(false);
                      setRejectReason("");
                    }}
                    className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleRejectWithReason}
                    className="px-6 py-2 bg-red-600 text-white text-sm font-bold rounded-[12px] hover:bg-red-700 transition-all shadow-lg shadow-red-600/20 flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Rechazar Solicitud
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Rejection Reason Modal */}
      <AnimatePresence>
        {viewRejectionRequest && (
          <div className="fixed inset-0 z-[125] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewRejectionRequest(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-[12px] shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 bg-red-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Motivo del Rechazo</h3>
                      <p className="text-xs text-gray-500">Razón proporcionada por el administrador</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setViewRejectionRequest(null)} 
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-gray-50 p-4 rounded-[12px] border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Solicitud</p>
                  <p className="text-sm font-bold text-gray-900">{viewRejectionRequest.recurso}</p>
                  <p className="text-xs text-gray-500 mt-2">Solicitante</p>
                  <p className="text-sm font-bold text-gray-900">{viewRejectionRequest.solicitante}</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-gray-700">Motivo</label>
                  <div className="bg-red-50 border border-red-200 rounded-[12px] p-4">
                    <p className="text-sm text-gray-700">{viewRejectionRequest.motivoRechazo || "Sin motivo especificado"}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setViewRejectionRequest(null)}
                  className="w-full py-2.5 bg-gray-100 text-gray-700 rounded-[12px] font-bold hover:bg-gray-200 transition-all"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}