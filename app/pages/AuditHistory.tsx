import React, { useState, useMemo } from "react";
import { 
  Search, 
  Filter, 
  X, 
  ChevronLeft,
  ChevronRight,
  FileText,
  Inbox,
  Calendar as CalendarIcon,
  User as UserIcon,
  Building2,
  Package,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Ban,
  History as HistoryIcon,
  Info,
  Eye,
  Pencil,
  Power,
  ArrowLeft,
  RefreshCcw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "../components/DashboardLayout";
import { useNavigate } from "react-router";

// --- Types ---

type AuditStatus = "Devuelta" | "Finalizada" | "Rechazada" | "Cancelada";

interface AuditRecord {
  id: string;
  recurso: string;
  disponibilidad: "Espacio" | "Equipo"; // Renamed from tipo
  usuario: string;
  activo: boolean; // New field for "Estado"
  estatusFinal: AuditStatus; // Renamed from estado
  fechaUso: string;
  fechaDevolucion?: string;
  motivoSolicitud: string;
  motivoRechazo?: string;
}

// --- Mock Data ---

const AUDIT_RECORDS: AuditRecord[] = [
  {
    id: "AUD-001",
    recurso: "Auditorio Principal",
    disponibilidad: "Espacio",
    usuario: "Ing. Ricardo Sosa",
    activo: true,
    estatusFinal: "Finalizada",
    fechaUso: "2026-03-15",
    motivoSolicitud: "Conferencia de Ciberseguridad"
  },
  {
    id: "AUD-002",
    recurso: "Laptop Dell Latitude 5420",
    disponibilidad: "Equipo",
    usuario: "Shanny Ramos",
    activo: true,
    estatusFinal: "Devuelta",
    fechaUso: "2026-03-12",
    fechaDevolucion: "2026-03-12",
    motivoSolicitud: "Exposición de Proyecto Integrador"
  },
  {
    id: "AUD-003",
    recurso: "Sala de Juntas Rectoría",
    disponibilidad: "Espacio",
    usuario: "Dra. Elena Martinez",
    activo: false,
    estatusFinal: "Rechazada",
    fechaUso: "2026-03-10",
    motivoSolicitud: "Reunión de Academia",
    motivoRechazo: "Mantenimiento preventivo programado."
  },
  {
    id: "AUD-004",
    recurso: "Proyector Epson PowerLite",
    disponibilidad: "Equipo",
    usuario: "Mtro. Pablo Cuevas",
    activo: true,
    estatusFinal: "Devuelta",
    fechaUso: "2026-03-08",
    fechaDevolucion: "2026-03-08",
    motivoSolicitud: "Clase Magistral"
  }
];

export default function AuditHistory() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<AuditRecord[]>(AUDIT_RECORDS);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDisponibilidad, setFilterDisponibilidad] = useState<string>("all");
  const [filterEstatus, setFilterEstatus] = useState<string>("all");

  // UI States
  const [editingRecord, setEditingRecord] = useState<AuditRecord | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const handleFilterChange = (setter: (v: string) => void, val: string) => {
    setFilterDisponibilidad("all");
    setFilterEstatus("all");
    setter(val);
    setCurrentPage(1);
  };

  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      if (filterDisponibilidad !== "all" && record.disponibilidad !== filterDisponibilidad) return false;
      if (filterEstatus !== "all" && record.estatusFinal !== filterEstatus) return false;
      if (searchQuery && !record.recurso.toLowerCase().includes(searchQuery.toLowerCase()) && !record.usuario.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [records, filterDisponibilidad, filterEstatus, searchQuery]);

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
  const paginatedRecords = filteredRecords.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleToggleActive = (record: AuditRecord) => {
    setRecords(prev => prev.map(r => r.id === record.id ? { ...r, activo: !r.activo } : r));
    toast.success(`Estado del registro actualizado.`);
  };

  const handleOpenModal = (record: AuditRecord, viewMode: boolean) => {
    setEditingRecord(record);
    setIsViewMode(viewMode);
  };

  const handleSaveRecord = (formData: Partial<AuditRecord>) => {
    if (editingRecord) {
      setRecords(prev => prev.map(r => r.id === editingRecord.id ? { ...r, ...formData } : r));
      toast.success("Registro actualizado correctamente.");
      setEditingRecord(null);
      setIsViewMode(false);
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
              <h1 className="text-2xl font-bold text-gray-900">Historial</h1>
              <p className="text-gray-500 mt-1">Consulta y análisis de registros históricos de recursos.</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-[12px] border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Estatus Final</label>
              <select 
                value={filterEstatus}
                onChange={(e) => handleFilterChange(setFilterEstatus, e.target.value)}
                disabled={filterDisponibilidad !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todos los Estatus</option>
                <option value="Devuelta">Devuelta</option>
                <option value="Finalizada">Finalizada</option>
                <option value="Rechazada">Rechazada</option>
                <option value="Cancelada">Cancelada</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Búsqueda</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  placeholder="Recurso o usuario..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                />
              </div>
            </div>
          </div>
          <button 
            onClick={() => { setFilterDisponibilidad("all"); setFilterEstatus("all"); setSearchQuery(""); }}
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
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Actividad/Recurso</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"><span className="font-bold">Categoría</span></th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">DISPONIBILIDAD</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedRecords.length > 0 ? (
                  paginatedRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-900">{record.recurso}</span>
                          <span className="text-[11px] font-bold text-gray-400 uppercase">{record.usuario}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                          record.disponibilidad === "Espacio" ? "bg-purple-50 text-purple-600" : "bg-blue-50 text-blue-600"
                        }`}>
                          {record.disponibilidad === "Espacio" ? <Building2 className="w-2.5 h-2.5" /> : <Package className="w-2.5 h-2.5" />}
                          {record.disponibilidad}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          record.activo 
                            ? "bg-green-100 text-green-700" 
                            : "bg-red-100 text-red-700"
                        }`}>
                          {record.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          record.estatusFinal === "Finalizada" ? "bg-green-100 text-green-700" :
                          record.estatusFinal === "Devuelta" ? "bg-emerald-100 text-emerald-700" :
                          record.estatusFinal === "Rechazada" || record.estatusFinal === "Cancelada" ? "bg-red-100 text-red-700" :
                          "bg-gray-100 text-gray-700"
                        }`}>
                          {record.estatusFinal}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenModal(record, true)}
                            className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                            title="Visualizar"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => handleOpenModal(record, false)}
                            className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                            title="Editar"
                          >
                            <Pencil className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => handleToggleActive(record)}
                            className={`p-1.5 rounded-md transition-all ${
                              record.activo 
                                ? "text-red-400 hover:text-red-600 hover:bg-red-50" 
                                : "text-green-400 hover:text-green-600 hover:bg-green-50"
                            }`}
                            title={record.activo ? "Desactivar" : "Activar"}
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
                        <p className="text-gray-500 font-medium">No se encontraron registros en el historial.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredRecords.length > 0 && (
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
        {editingRecord && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setEditingRecord(null); setIsViewMode(false); }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-2xl bg-white rounded-[12px] shadow-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h3 className="text-lg font-bold text-gray-900">
                  {isViewMode ? "Visualizar Registro Histórico" : "Modificar Registro Histórico"}
                </h3>
                <button onClick={() => { setEditingRecord(null); setIsViewMode(false); }} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isViewMode) return;
                  const formData = new FormData(e.currentTarget);
                  handleSaveRecord({
                    recurso: formData.get("recurso") as string,
                    usuario: formData.get("usuario") as string,
                    estatusFinal: formData.get("estatusFinal") as any,
                    motivoSolicitud: formData.get("motivoSolicitud") as string,
                  });
                }}
                className="p-6 space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Recurso</label>
                    <input name="recurso" required disabled={isViewMode} defaultValue={editingRecord.recurso} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Usuario</label>
                    <input name="usuario" required disabled={isViewMode} defaultValue={editingRecord.usuario} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Estatus Final</label>
                    <select name="estatusFinal" required disabled={isViewMode} defaultValue={editingRecord.estatusFinal} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50">
                      <option value="Devuelta">Devuelta</option>
                      <option value="Finalizada">Finalizada</option>
                      <option value="Rechazada">Rechazada</option>
                      <option value="Cancelada">Cancelada</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Fecha Uso</label>
                    <input type="date" disabled defaultValue={editingRecord.fechaUso} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm bg-gray-50" />
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Propósito/Motivo</label>
                    <textarea name="motivoSolicitud" rows={3} disabled={isViewMode} defaultValue={editingRecord.motivoSolicitud} className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none resize-none disabled:bg-gray-50" />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button 
                    type="button"
                    onClick={() => { setEditingRecord(null); setIsViewMode(false); }}
                    className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {isViewMode ? "Cerrar" : "Cancelar"}
                  </button>
                  {!isViewMode && (
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-[#007A33] text-white text-sm font-bold rounded-[12px] hover:bg-[#006a2d] transition-all shadow-lg shadow-[#007A33]/20"
                    >
                      Guardar Cambios
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}