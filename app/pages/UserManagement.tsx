import React, { useState, useMemo } from "react";
import { 
  Filter, 
  X, 
  Edit3, 
  Power,
  ChevronLeft, 
  ChevronRight,
  UserPlus,
  RefreshCcw,
  AlertCircle,
  Inbox,
  CheckCircle2,
  Lock,
  Eye,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router";
import { DashboardLayout } from "../components/DashboardLayout";

// --- Types ---

interface User {
  id: string;
  matricula: string;
  nombre: string;
  correo: string;
  rol: "Administrador" | "Usuario solicitante";
  tipo: "Estudiante" | "Personal";
  estado: "Activo" | "Inactivo";
  telefono: string;
}

// --- Mock Data ---

const INITIAL_USERS: User[] = [
  { id: "1", matricula: "20213UT001", nombre: "Shanny Ramos", correo: "shanny.ramos@utez.edu.mx", rol: "Administrador", tipo: "Personal", estado: "Activo", telefono: "7771234567" },
  { id: "2", matricula: "20213UT042", nombre: "Juan Pérez García", correo: "juan.perez@utez.edu.mx", rol: "Usuario solicitante", tipo: "Estudiante", estado: "Activo", telefono: "7779876543" },
  { id: "3", matricula: "20213UT125", nombre: "Maria Elena Lopez", correo: "maria.lopez@utez.edu.mx", rol: "Usuario solicitante", tipo: "Estudiante", estado: "Inactivo", telefono: "7774561234" },
  { id: "4", matricula: "20202UT088", nombre: "Roberto Jimenez", correo: "roberto.jimenez@utez.edu.mx", rol: "Usuario solicitante", tipo: "Personal", estado: "Activo", telefono: "7777894561" },
  { id: "5", matricula: "20211UT015", nombre: "Ana Laura Torres", correo: "ana.torres@utez.edu.mx", rol: "Administrador", tipo: "Personal", estado: "Activo", telefono: "7773216549" },
  { id: "6", matricula: "20213UT099", nombre: "Carlos Sanchez", correo: "carlos.sanchez@utez.edu.mx", rol: "Usuario solicitante", tipo: "Estudiante", estado: "Activo", telefono: "7776549870" },
  { id: "7", matricula: "20221UT002", nombre: "Daniela Ruiz", correo: "daniela.ruiz@utez.edu.mx", rol: "Usuario solicitante", tipo: "Estudiante", estado: "Inactivo", telefono: "7771593574" },
  { id: "8", matricula: "20193UT055", nombre: "Fernando Gomez", correo: "fernando.gomez@utez.edu.mx", rol: "Usuario solicitante", tipo: "Personal", estado: "Activo", telefono: "7777531598" },
];

export default function UserManagement() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  
  // Filter States
  const [filterRol, setFilterRol] = useState<string>("all");
  const [filterTipo, setFilterTipo] = useState<string>("all");
  const [filterEstado, setFilterEstado] = useState<string>("all");

  // Selection states for Modals
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [confirmToggle, setConfirmToggle] = useState<User | null>(null);

  const handleOpenModal = (user: User, viewMode: boolean) => {
    setEditingUser(user);
    setIsViewMode(viewMode);
  };

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Single-active Filter Logic: When one is set, others reset
  const handleFilterRolChange = (val: string) => {
    setFilterRol(val);
    setFilterTipo("all");
    setFilterEstado("all");
    setCurrentPage(1);
  };

  const handleFilterTipoChange = (val: string) => {
    setFilterTipo(val);
    setFilterRol("all");
    setFilterEstado("all");
    setCurrentPage(1);
  };

  const handleFilterEstadoChange = (val: string) => {
    setFilterEstado(val);
    setFilterRol("all");
    setFilterTipo("all");
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilterRol("all");
    setFilterTipo("all");
    setFilterEstado("all");
    setCurrentPage(1);
  };

  // Filtering Logic
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      if (filterRol !== "all" && user.rol !== filterRol) return false;
      if (filterTipo !== "all" && user.tipo !== filterTipo) return false;
      if (filterEstado !== "all" && user.estado !== filterEstado) return false;
      return true;
    });
  }, [users, filterRol, filterTipo, filterEstado]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleToggleStatus = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId && u.rol !== "Administrador") {
        return { ...u, estado: u.estado === "Activo" ? "Inactivo" : "Activo" };
      }
      return u;
    }));
    setConfirmToggle(null);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    setEditingUser(null);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Administración de Usuarios</h1>
            <p className="text-gray-500 mt-1">Gestión centralizada de accesos y perfiles universitarios.</p>
          </div>
          <button 
            onClick={() => navigate("/users/new")}
            className="flex items-center gap-2 bg-[#007A33] text-white px-5 py-2.5 rounded-[12px] font-medium hover:bg-[#006a2d] transition-all shadow-md"
          >
            <UserPlus className="w-5 h-5" />
            Nuevo Usuario
          </button>
        </div>

        {/* Filter Bar (Horizontal, single-select rule) */}
        <div className="bg-white p-4 rounded-[12px] border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase">Filtrar por Rol</label>
              <select 
                value={filterRol}
                onChange={(e) => handleFilterRolChange(e.target.value)}
                disabled={filterTipo !== "all" || filterEstado !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todos los Roles</option>
                <option value="Administrador">Administrador</option>
                <option value="Usuario solicitante">Usuario solicitante</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase">Filtrar por Tipo</label>
              <select 
                value={filterTipo}
                onChange={(e) => handleFilterTipoChange(e.target.value)}
                disabled={filterRol !== "all" || filterEstado !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todos los Tipos</option>
                <option value="Estudiante">Estudiante</option>
                <option value="Personal">Personal</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase">Filtrar por Estado</label>
              <select 
                value={filterEstado}
                onChange={(e) => handleFilterEstadoChange(e.target.value)}
                disabled={filterRol !== "all" || filterTipo !== "all"}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">Todos los Estados</option>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>
          <button 
            onClick={handleClearFilters}
            className="px-4 py-2 text-sm font-semibold text-gray-600 border border-gray-200 rounded-[12px] hover:bg-gray-50 transition-colors flex items-center gap-2 h-10"
          >
            <RefreshCcw className="w-4 h-4" />
            Limpiar Filtros
          </button>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-[12px] border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Matrícula / ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Nombre Completo</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Correo Institucional</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Rol</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Tipo</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4 text-sm font-medium text-gray-600">{user.matricula}</td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-900">{user.nombre}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{user.correo}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium px-2 py-1 rounded-md bg-blue-50 text-blue-700">
                          {user.rol}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{user.tipo}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          user.estado === "Activo" 
                            ? "bg-green-100 text-green-700" 
                            : "bg-gray-100 text-gray-600"
                        }`}>
                          {user.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-3">
                          <button 
                            onClick={() => handleOpenModal(user, true)}
                            className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                            title="Visualizar"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          
                          <button 
                            onClick={() => handleOpenModal(user, false)}
                            className="p-1.5 text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 rounded-md transition-all" 
                            title="Modificar"
                          >
                            <Edit3 className="w-4.5 h-4.5" />
                          </button>
                          
                          {user.rol === "Administrador" ? (
                            <div className="group relative">
                              <button 
                                className="p-1.5 text-gray-200 cursor-not-allowed"
                                disabled
                              >
                                <Power className="w-4.5 h-4.5" />
                              </button>
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                Los administradores no pueden ser desactivados.
                              </div>
                            </div>
                          ) : (
                            <button 
                              onClick={() => setConfirmToggle(user)}
                              className={`p-1.5 rounded-md transition-all ${
                                user.estado === "Activo" 
                                  ? "text-red-400 hover:text-red-600 hover:bg-red-50" 
                                  : "text-green-400 hover:text-green-600 hover:bg-green-50"
                              }`}
                              title={user.estado === "Activo" ? "Desactivar" : "Activar"}
                            >
                              <Power className="w-4.5 h-4.5" />
                            </button>
                          )}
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
                          {users.length === 0 ? "No existen usuarios registrados" : "No se encontraron resultados"}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredUsers.length > 0 && (
            <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                Página <span className="font-semibold text-gray-900">{currentPage}</span> de <span className="font-semibold text-gray-900">{totalPages}</span>
              </span>
              <div className="flex items-center gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  className="p-1.5 border border-gray-200 rounded-[8px] text-gray-400 hover:bg-white hover:text-gray-600 disabled:opacity-50 transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button 
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="p-1.5 border border-gray-200 rounded-[8px] text-gray-400 hover:bg-white hover:text-gray-600 disabled:opacity-50 transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* Edit/View Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingUser(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-[12px] shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h3 className="text-lg font-bold text-gray-900">{isViewMode ? "Visualizar Usuario" : "Modificar Usuario"}</h3>
                <button onClick={() => setEditingUser(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!isViewMode) handleUpdateUser(editingUser);
                }}
                className="p-6 space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Nombre Completo</label>
                    <input 
                      type="text" 
                      required
                      disabled={isViewMode}
                      value={editingUser.nombre}
                      onChange={(e) => setEditingUser({...editingUser, nombre: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Matrícula / ID</label>
                    <input 
                      type="text" 
                      required
                      disabled={isViewMode}
                      value={editingUser.matricula}
                      onChange={(e) => setEditingUser({...editingUser, matricula: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Correo Institucional</label>
                    <input 
                      type="email" 
                      required
                      disabled={isViewMode}
                      value={editingUser.correo}
                      onChange={(e) => setEditingUser({...editingUser, correo: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Rol</label>
                    <select 
                      disabled={isViewMode}
                      value={editingUser.rol}
                      onChange={(e) => setEditingUser({...editingUser, rol: e.target.value as any})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    >
                      <option value="Administrador">Administrador</option>
                      <option value="Usuario solicitante">Usuario solicitante</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Teléfono</label>
                    <input 
                      type="tel" 
                      disabled={isViewMode}
                      value={editingUser.telefono}
                      onChange={(e) => setEditingUser({...editingUser, telefono: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>
                  {!isViewMode && (
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-gray-700">Contraseña (Nueva)</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                          type="password" 
                          placeholder="••••••••"
                          className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button 
                    type="button"
                    onClick={() => setEditingUser(null)}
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

      {/* Confirmation Dialog (Toggle Status) */}
      <AnimatePresence>
        {confirmToggle && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmToggle(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-[12px] shadow-2xl p-6 overflow-hidden"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  confirmToggle.estado === "Activo" ? "bg-red-50 text-red-500" : "bg-green-50 text-green-500"
                }`}>
                  {confirmToggle.estado === "Activo" ? <AlertCircle className="w-8 h-8" /> : <CheckCircle2 className="w-8 h-8" />}
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-gray-900">
                    {confirmToggle.estado === "Activo" ? "¿Desactivar Usuario?" : "¿Activar Usuario?"}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {confirmToggle.estado === "Activo" 
                      ? "El usuario ya no podrá loguear en el sistema hasta que sea activado nuevamente." 
                      : "El acceso será restaurado y el usuario podrá volver a ingresar al sistema."}
                  </p>
                </div>

                <div className="flex flex-col w-full gap-2 pt-4">
                  <button 
                    onClick={() => handleToggleStatus(confirmToggle.id)}
                    className={`w-full py-2.5 rounded-[12px] font-bold text-white transition-all shadow-lg ${
                      confirmToggle.estado === "Activo" 
                        ? "bg-red-500 hover:bg-red-600 shadow-red-500/20" 
                        : "bg-[#007A33] hover:bg-[#006a2d] shadow-[#007A33]/20"
                    }`}
                  >
                    Confirmar {confirmToggle.estado === "Activo" ? "Desactivación" : "Activación"}
                  </button>
                  <button 
                    onClick={() => setConfirmToggle(null)}
                    className="w-full py-2.5 rounded-[12px] font-bold text-gray-500 hover:bg-gray-50 transition-all"
                  >
                    Cancelar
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