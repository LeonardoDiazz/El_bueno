import React, { useState } from "react";
import { 
  Search, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Clock3, 
  XCircle,
  ChevronRight,
  ChevronLeft,
  Filter,
  Download,
  Eye,
  Pencil,
  Power,
  AlertTriangle,
  X,
  History
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "../components/DashboardLayout";
import { toast } from "sonner";

interface RequestHistoryItem {
  id: string;
  resource: string;
  type: "Espacio" | "Equipo";
  usageDate: string;
  timeRange: string;
  requestDate: string;
  status: "Pendiente" | "Aprobada" | "Rechazada" | "Finalizada";
  rejectionReason?: string;
  description?: string;
  location?: string;
  capacity?: number;
}

const historyItems: RequestHistoryItem[] = [
  { 
    id: "UTEZ-2026-042", 
    resource: "Auditorio Principal", 
    type: "Espacio", 
    usageDate: "20 Mar, 2026", 
    timeRange: "08:00 - 10:00", 
    requestDate: "12 Mar, 2026", 
    status: "Pendiente",
    description: "Conferencia sobre Inteligencia Artificial",
    location: "Edificio A, Planta Baja",
    capacity: 150
  },
  { 
    id: "UTEZ-2026-038", 
    resource: "Proyector Epson X41", 
    type: "Equipo", 
    usageDate: "15 Mar, 2026", 
    timeRange: "10:00 - 14:00", 
    requestDate: "10 Mar, 2026", 
    status: "Aprobada",
    description: "Presentación de proyecto de tesis",
    location: "Laboratorio 3"
  },
  { 
    id: "UTEZ-2026-025", 
    resource: "Laptop Dell Inspiron 15", 
    type: "Equipo", 
    usageDate: "05 Mar, 2026", 
    timeRange: "09:00 - 18:00", 
    requestDate: "01 Mar, 2026", 
    status: "Finalizada",
    description: "Desarrollo de software",
    location: "Biblioteca"
  },
  { 
    id: "UTEZ-2026-012", 
    resource: "Sala de Juntas", 
    type: "Espacio", 
    usageDate: "20 Feb, 2026", 
    timeRange: "11:00 - 13:00", 
    requestDate: "15 Feb, 2026", 
    status: "Rechazada",
    rejectionReason: "El espacio ya está reservado para una reunión administrativa en ese horario. Por favor, solicite otro horario o considere usar la Sala de Conferencias B.",
    description: "Reunión de equipo",
    location: "Edificio B, Segundo Piso",
    capacity: 12
  },
  { 
    id: "UTEZ-2026-005", 
    resource: "Cancha de Futbol 7", 
    type: "Espacio", 
    usageDate: "10 Feb, 2026", 
    timeRange: "16:00 - 18:00", 
    requestDate: "05 Feb, 2026", 
    status: "Finalizada",
    description: "Partido amistoso interdepartamental",
    location: "Área Deportiva",
    capacity: 50
  },
];

const StatusBadge = ({ status }: { status: RequestHistoryItem["status"] }) => {
  const styles = {
    Pendiente: "bg-amber-50 text-amber-700 border-amber-100",
    Aprobada: "bg-green-50 text-green-700 border-green-100",
    Rechazada: "bg-red-50 text-red-700 border-red-100",
    Finalizada: "bg-blue-50 text-blue-700 border-blue-100",
  };

  const icons = {
    Pendiente: <Clock3 className="w-3.5 h-3.5" />,
    Aprobada: <CheckCircle2 className="w-3.5 h-3.5" />,
    Rechazada: <XCircle className="w-3.5 h-3.5" />,
    Finalizada: <CheckCircle2 className="w-3.5 h-3.5" />,
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${styles[status]}`}>
      {icons[status]}
      {status}
    </span>
  );
};

export default function RequestHistory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [viewingItem, setViewingItem] = useState<RequestHistoryItem | null>(null);
  const [editingItem, setEditingItem] = useState<RequestHistoryItem | null>(null);
  const [cancelingItem, setCancelingItem] = useState<RequestHistoryItem | null>(null);
  const [viewRejectionItem, setViewRejectionItem] = useState<RequestHistoryItem | null>(null);
  const [requests, setRequests] = useState<RequestHistoryItem[]>(historyItems);

  const filteredItems = requests.filter(item => 
    item.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCancelRequest = () => {
    if (cancelingItem) {
      setRequests(prev => prev.map(r => 
        r.id === cancelingItem.id ? { ...r, status: "Finalizada" as const } : r
      ));
      toast.success("Solicitud cancelada correctamente.");
      setCancelingItem(null);
    }
  };

  const handleUpdateRequest = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (editingItem) {
      setRequests(prev => prev.map(r => 
        r.id === editingItem.id ? {
          ...r,
          usageDate: formData.get("usageDate") as string,
          timeRange: formData.get("timeRange") as string,
          description: formData.get("description") as string,
        } : r
      ));
      toast.success("Solicitud actualizada correctamente.");
      setEditingItem(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8 pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mi Historial</h1>
            <p className="text-gray-500 mt-1">Consulta y da seguimiento a tus solicitudes realizadas.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all shadow-sm text-sm">
            <Download className="w-4 h-4" />
            Exportar reporte
          </button>
        </div>

        {/* Filters & Search */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 group w-full">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400 group-focus-within:text-[#00843D] transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Buscar por recurso o folio..."
              className="block w-full pl-11 pr-4 py-2.5 bg-[#f8fafc] border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-100 transition-all">
              <Filter className="w-4 h-4" />
              Filtrar
            </button>
            <div className="h-10 w-px bg-gray-200 hidden md:block" />
            <select className="flex-1 md:flex-none bg-gray-50 border border-gray-200 text-gray-600 px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#00843D]/10 transition-all">
              <option>Más recientes</option>
              <option>Más antiguos</option>
              <option>Solo espacios</option>
              <option>Solo equipos</option>
            </select>
          </div>
        </div>

        {/* History Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50">
                <tr>
                  <th className="px-6 py-5 text-xs font-bold text-gray-500 uppercase tracking-wider">Folio</th>
                  <th className="px-6 py-5 text-xs font-bold text-gray-500 uppercase tracking-wider">Recurso</th>
                  <th className="px-6 py-5 text-xs font-bold text-gray-500 uppercase tracking-wider">Tipo</th>
                  <th className="px-6 py-5 text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha de Uso</th>
                  <th className="px-6 py-5 text-xs font-bold text-gray-500 uppercase tracking-wider">Horario</th>
                  <th className="px-6 py-5 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Estado</th>
                  <th className="px-6 py-5 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredItems.map((item) => (
                  <motion.tr 
                    key={item.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50/80 transition-colors group cursor-default"
                  >
                    <td className="px-6 py-5">
                      <span className="text-xs font-mono font-bold text-[#00843D] bg-[#00843D]/5 px-2 py-1 rounded border border-[#00843D]/10">
                        {item.id}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-bold text-gray-900">{item.resource}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-sm text-gray-600">{item.type}</span>
                    </td>
                    <td className="px-6 py-5 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        {item.usageDate}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        {item.timeRange}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {/* Visualizar - Always enabled */}
                        <button 
                          onClick={() => setViewingItem(item)}
                          className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                          title="Visualizar"
                        >
                          <Eye className="w-4.5 h-4.5" />
                        </button>
                        
                        {/* Modificar - Only enabled when Pendiente */}
                        <button 
                          onClick={() => item.status === "Pendiente" && setEditingItem(item)}
                          disabled={item.status !== "Pendiente"}
                          className={`p-1.5 rounded-md transition-all ${
                            item.status === "Pendiente"
                              ? "text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 cursor-pointer"
                              : "text-gray-300 cursor-not-allowed"
                          }`}
                          title={item.status === "Pendiente" ? "Editar" : "No disponible"}
                        >
                          <Pencil className="w-4.5 h-4.5" />
                        </button>
                        
                        {/* Cancelar - Only enabled when Pendiente */}
                        <button 
                          onClick={() => item.status === "Pendiente" && setCancelingItem(item)}
                          disabled={item.status !== "Pendiente"}
                          className={`p-1.5 rounded-md transition-all ${
                            item.status === "Pendiente"
                              ? "text-red-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              : "text-gray-300 cursor-not-allowed"
                          }`}
                          title={item.status === "Pendiente" ? "Cancelar" : "No disponible"}
                        >
                          <Power className="w-4.5 h-4.5" />
                        </button>
                        
                        {/* Motivo Rechazo - Only enabled when Rechazada */}
                        <button 
                          onClick={() => item.status === "Rechazada" && item.rejectionReason && setViewRejectionItem(item)}
                          disabled={item.status !== "Rechazada" || !item.rejectionReason}
                          className={`p-1.5 rounded-md transition-all ${
                            item.status === "Rechazada" && item.rejectionReason
                              ? "text-red-600 hover:bg-red-50 cursor-pointer"
                              : "text-gray-300 cursor-not-allowed"
                          }`}
                          title={item.status === "Rechazada" ? "Ver Motivo de Rechazo" : "No disponible"}
                        >
                          <AlertTriangle className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredItems.length === 0 && (
            <div className="py-20 text-center">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                <History className="w-10 h-10 text-gray-200" />
              </div>
              <h3 className="text-gray-900 font-bold text-lg">Sin resultados</h3>
              <p className="text-gray-500 max-w-xs mx-auto mt-2">No encontramos solicitudes que coincidan con tu búsqueda.</p>
            </div>
          )}

          <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-50 flex items-center justify-between text-xs text-gray-500">
            <p>Mostrando {filteredItems.length} de {requests.length} solicitudes</p>
            <div className="flex items-center gap-2">
              <button disabled className="p-1 hover:bg-white rounded transition-colors disabled:opacity-30">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-gray-900">1</span>
              <button disabled className="p-1 hover:bg-white rounded transition-colors disabled:opacity-30">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Read-only reminder */}
        <div className="p-5 rounded-2xl bg-gray-900 text-white flex items-center gap-4 shadow-xl">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center shrink-0 border border-white/20">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm">Gestión Inteligente de Solicitudes</h4>
            <p className="text-xs text-white/60 mt-0.5">
              Puedes modificar o cancelar tus solicitudes mientras estén en estado Pendiente. Una vez aprobadas, rechazadas o finalizadas, estas acciones se deshabilitan.
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {/* View Details Modal */}
        {viewingItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingItem(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-[12px] shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h3 className="text-lg font-bold text-gray-900">Detalles de la Solicitud</h3>
                <button onClick={() => setViewingItem(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Folio</label>
                    <p className="text-sm font-bold text-gray-900">{viewingItem.id}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Estado</label>
                    <div><StatusBadge status={viewingItem.status} /></div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Recurso</label>
                    <p className="text-sm font-bold text-gray-900">{viewingItem.resource}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Tipo</label>
                    <p className="text-sm text-gray-700">{viewingItem.type}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Fecha de uso</label>
                    <p className="text-sm text-gray-700">{viewingItem.usageDate.split(' ')[0]}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hora de inicio</label>
                    <p className="text-sm text-gray-700">{viewingItem.timeRange.split(' - ')[0]}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Fecha de finalización</label>
                    <p className="text-sm text-gray-700">{viewingItem.usageDate.split(' ')[0]}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hora de finalización</label>
                    <p className="text-sm text-gray-700">{viewingItem.timeRange.split(' - ')[1]}</p>
                  </div>
                  {viewingItem.location && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-500 uppercase">Ubicación</label>
                      <p className="text-sm text-gray-700">{viewingItem.location}</p>
                    </div>
                  )}
                  {viewingItem.capacity && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-500 uppercase">Capacidad</label>
                      <p className="text-sm text-gray-700">{viewingItem.capacity} personas</p>
                    </div>
                  )}
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Descripción</label>
                    <p className="text-sm text-gray-700">{viewingItem.description || "Sin descripción"}</p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => setViewingItem(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-[12px] font-bold hover:bg-gray-200 transition-all"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Edit Modal */}
        {editingItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingItem(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-[12px] shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h3 className="text-lg font-bold text-gray-900">Modificar Solicitud</h3>
                <button onClick={() => setEditingItem(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleUpdateRequest} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Recurso</label>
                    <input 
                      type="text"
                      value={editingItem.resource}
                      disabled
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm bg-gray-50 text-gray-600"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Tipo</label>
                    <input 
                      type="text"
                      value={editingItem.type}
                      disabled
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm bg-gray-50 text-gray-600"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Fecha de Uso</label>
                    <input 
                      name="usageDate"
                      type="text"
                      defaultValue={editingItem.usageDate}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Horario</label>
                    <input 
                      name="timeRange"
                      type="text"
                      defaultValue={editingItem.timeRange}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                    />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Descripción</label>
                    <textarea 
                      name="description"
                      defaultValue={editingItem.description}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none resize-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-[12px] font-bold hover:bg-gray-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#007A33] text-white rounded-[12px] font-bold hover:bg-[#006a2d] transition-all"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Cancel Confirmation Modal */}
        {cancelingItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCancelingItem(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-[12px] shadow-2xl overflow-hidden"
            >
              <div className="p-6 space-y-4">
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-7 h-7 text-red-500" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-gray-900">Cancelar Solicitud</h3>
                    <p className="text-sm text-gray-500">
                      ¿Estás seguro que deseas cancelar la solicitud <span className="font-bold text-gray-900">{cancelingItem.resource}</span>?
                    </p>
                    <p className="text-xs text-red-600 font-medium">Esta acción no se puede deshacer.</p>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setCancelingItem(null)}
                    className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-[12px] font-bold hover:bg-gray-200 transition-all"
                  >
                    No, mantener
                  </button>
                  <button
                    onClick={handleCancelRequest}
                    className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-[12px] font-bold hover:bg-red-700 transition-all"
                  >
                    Sí, cancelar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* View Rejection Reason Modal */}
        {viewRejectionItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewRejectionItem(null)}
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
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Motivo del Rechazo</h3>
                      <p className="text-xs text-gray-500">Razón proporcionada por el administrador</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setViewRejectionItem(null)} 
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-gray-50 p-4 rounded-[12px] border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Solicitud</p>
                  <p className="text-sm font-bold text-gray-900">{viewRejectionItem.resource}</p>
                  <p className="text-xs text-gray-500 mt-2">ID</p>
                  <p className="text-sm font-bold text-gray-900">#{viewRejectionItem.id}</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-gray-700">Motivo del Rechazo</label>
                  <div className="bg-red-50 border border-red-200 rounded-[12px] p-4">
                    <p className="text-sm text-gray-700 leading-relaxed">{viewRejectionItem.rejectionReason || "Sin motivo especificado"}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setViewRejectionItem(null)}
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