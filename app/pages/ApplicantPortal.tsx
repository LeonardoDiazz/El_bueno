import React, { useState, useMemo, useEffect } from "react";
import {
  Home,
  Plus,
  History,
  User,
  Search,
  Building2,
  Package,
  Clock,
  Calendar as CalendarIcon,
  AlertTriangle,
  LogOut,
  X,
  ChevronRight,
  MapPin,
  Users,
  Monitor,
  Inbox,
  CheckCircle2,
  XCircle,
  Ban,
  Eye,
  Lock,
  Phone,
  Loader2,
  Pencil,
  Power
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { Resource, ResourceRequest, CreateRequestPayload } from "../types/database";
import { 
  fetchResources, 
  fetchUserRequests, 
  createRequest, 
  updateUserProfile,
  subscribeToResourceChanges,
  subscribeToUserRequests
} from "../services/api";

// --- Types ---

type ResourceType = "Espacio" | "Equipo";
type RequestStatus = "Pendiente" | "Aprobada" | "Rechazada" | "Cancelada" | "En préstamo" | "Devuelta";

export default function ApplicantPortal() {
  const navigate = useNavigate();
  const { user, logout, updateUserProfile: updateAuthProfile } = useAuth();
  
  // Redirect if not logged in or if admin
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role === "Administrador") {
      navigate("/dashboard");
      return;
    }
  }, [user, navigate]);

  const [currentView, setCurrentView] = useState<"home" | "newRequest" | "history" | "profile">("home");
  const [selectedResourceType, setSelectedResourceType] = useState<ResourceType | null>(null);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Data states with loading
  const [resources, setResources] = useState<Resource[]>([]);
  const [userRequests, setUserRequests] = useState<ResourceRequest[]>([]);
  const [isLoadingResources, setIsLoadingResources] = useState(true);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  
  // Profile states
  const [phone, setPhone] = useState(user?.phone || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // View Rejection Reason Modal State
  const [viewRejectionRequest, setViewRejectionRequest] = useState<ResourceRequest | null>(null);
  
  // Additional modal states for the 4 actions
  const [viewingRequest, setViewingRequest] = useState<ResourceRequest | null>(null);
  const [editingRequest, setEditingRequest] = useState<ResourceRequest | null>(null);
  const [cancelingRequest, setCancelingRequest] = useState<ResourceRequest | null>(null);

  // Load resources on mount
  useEffect(() => {
    loadResources();
  }, []);

  // Load user requests when switching to history view
  useEffect(() => {
    if (currentView === "history" && user) {
      loadUserRequests();
    }
  }, [currentView, user]);

  // Set up real-time subscriptions (ready for Supabase)
  useEffect(() => {
    if (!user) return;

    // Subscribe to resource changes
    const unsubscribeResources = subscribeToResourceChanges((payload) => {
      // This will handle real-time updates from Supabase
      loadResources();
    });

    // Subscribe to user request changes
    const unsubscribeRequests = subscribeToUserRequests(user.id, (payload) => {
      // This will handle real-time updates from Supabase
      if (currentView === "history") {
        loadUserRequests();
      }
    });

    return () => {
      unsubscribeResources();
      unsubscribeRequests();
    };
  }, [user, currentView]);

  // Load resources from API
  const loadResources = async () => {
    try {
      setIsLoadingResources(true);
      setIsSyncing(true);
      const data = await fetchResources();
      // Filter to show only available resources for students
      const availableResources = data.filter(resource => resource.disponible === true);
      setResources(availableResources);
    } catch (error) {
      toast.error("Error al cargar recursos");
      console.error(error);
    } finally {
      setIsLoadingResources(false);
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  // Load user requests from API
  const loadUserRequests = async () => {
    if (!user) return;
    
    try {
      setIsLoadingRequests(true);
      const data = await fetchUserRequests(user.id);
      setUserRequests(data);
    } catch (error) {
      toast.error("Error al cargar historial");
      console.error(error);
    } finally {
      setIsLoadingRequests(false);
    }
  };

  // Filter resources by search and type
  const filteredResources = useMemo(() => {
    return resources.filter(resource => {
      const matchesSearch = resource.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          resource.ubicacion?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedResourceType ? resource.tipo === selectedResourceType : true;
      return matchesSearch && matchesType;
    });
  }, [resources, searchQuery, selectedResourceType]);

  // Handle new request submission
  const handleSubmitRequest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !selectedResource) return;

    const formData = new FormData(e.currentTarget);
    
    const fechaInicio = formData.get("fechaInicio") as string;
    const horaInicio = formData.get("horaInicio") as string;
    const fechaDevolucion = formData.get("fechaDevolucion") as string;
    const horaDevolucion = formData.get("horaDevolucion") as string;
    const motivo = formData.get("motivo") as string;

    // Validate dates
    const inicioDateTime = new Date(`${fechaInicio}T${horaInicio}`);
    const devolucionDateTime = new Date(`${fechaDevolucion}T${horaDevolucion}`);

    if (devolucionDateTime <= inicioDateTime) {
      toast.error("La fecha de devolución debe ser posterior a la de inicio.");
      return;
    }

    if (!motivo.trim()) {
      toast.error("El motivo de la solicitud es obligatorio.");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload: CreateRequestPayload = {
        resource_id: selectedResource.id,
        user_id: user.id,
        start_time: inicioDateTime.toISOString(),
        end_time: devolucionDateTime.toISOString(),
        purpose: motivo
      };

      await createRequest(payload);
      
      toast.success("Solicitud enviada correctamente. Recibirás una notificación cuando sea revisada.");
      setSelectedResource(null);
      setCurrentView("history");
      loadUserRequests(); // Refresh the requests list
    } catch (error) {
      toast.error("Error al enviar la solicitud. Intenta nuevamente.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle profile update
  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    
    if (newPassword && newPassword !== confirmPassword) {
      toast.error("Las contraseñas no coinciden.");
      return;
    }

    if (newPassword && newPassword.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    try {
      setIsUpdatingProfile(true);

      const updates: any = {};
      if (phone !== user.phone) updates.phone = phone;
      if (newPassword) updates.password = newPassword;

      await updateUserProfile(user.id, updates);
      
      // Update auth context
      if (updates.phone) {
        updateAuthProfile({ phone });
      }

      toast.success("Perfil actualizado correctamente.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error("Error al actualizar el perfil.");
      console.error(error);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info("Sesión cerrada correctamente.");
    navigate("/login");
  };

  // Handle cancel request
  const handleCancelUserRequest = () => {
    if (cancelingRequest) {
      setUserRequests(prev => prev.map(r => 
        r.id === cancelingRequest.id ? { ...r, estado: "Cancelada" as RequestStatus } : r
      ));
      toast.success("Solicitud cancelada correctamente.");
      setCancelingRequest(null);
    }
  };

  // Handle update request
  const handleUpdateUserRequest = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (editingRequest) {
      setUserRequests(prev => prev.map(r => 
        r.id === editingRequest.id ? {
          ...r,
          fechaInicio: formData.get("fechaInicio") as string,
          horaInicio: formData.get("horaInicio") as string,
          horaDevolucion: formData.get("horaDevolucion") as string,
          purpose: formData.get("motivo") as string,
        } : r
      ));
      toast.success("Solicitud actualizada correctamente.");
      setEditingRequest(null);
    }
  };

  if (!user) {
    return null; // Or a loading spinner
  }

  // Render Sidebar Navigation
  const renderSidebar = () => (
    <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 flex flex-col z-50">
      {/* Logo & Branding */}
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-[#00843D]">DIGITAL CORE</h1>
        <p className="text-xs text-gray-500 mt-1">Portal del Solicitante</p>
      </div>

      {/* User Greeting */}
      <div className="px-6 py-4 bg-[#00843D]/5 border-b border-gray-200">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Bienvenid@</p>
        <p className="text-sm font-bold text-gray-900">Hola, {user.name.split(" ")[0]}</p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-1">
        <button
          onClick={() => setCurrentView("home")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-[8px] font-medium text-sm transition-all ${
            currentView === "home"
              ? "bg-[#00843D] text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Home className="w-5 h-5" />
          Inicio
        </button>
        <button
          onClick={() => {
            setCurrentView("newRequest");
            setSelectedResourceType(null);
          }}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-[8px] font-medium text-sm transition-all ${
            currentView === "newRequest"
              ? "bg-[#00843D] text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Plus className="w-5 h-5" />
          Nueva Solicitud
        </button>
        <button
          onClick={() => setCurrentView("history")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-[8px] font-medium text-sm transition-all ${
            currentView === "history"
              ? "bg-[#00843D] text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <History className="w-5 h-5" />
          Mi Historial
        </button>
        <button
          onClick={() => setCurrentView("profile")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-[8px] font-medium text-sm transition-all ${
            currentView === "profile"
              ? "bg-[#00843D] text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <User className="w-5 h-5" />
          Mi Perfil
        </button>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-[8px] font-medium text-sm text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut className="w-5 h-5" />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );

  // Render Home View
  const renderHomeView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Recursos Disponibles</h2>
          <p className="text-gray-500 mt-1">Explora y solicita espacios físicos o equipamiento institucional.</p>
        </div>
        {isSyncing && (
          <div className="flex items-center gap-2 text-sm text-[#00843D] font-medium">
            <Loader2 className="w-4 h-4 animate-spin" />
            Sincronizando...  
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="bg-white p-5 rounded-[12px] border border-gray-200 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar recursos por nombre o ubicación..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-[8px] text-sm focus:ring-2 focus:ring-[#00843D]/20 outline-none transition-all"
          />
        </div>
      </div>

      {/* Type Filter Tabs */}
      <div className="flex gap-3">
        <button
          onClick={() => setSelectedResourceType(null)}
          className={`px-4 py-2 rounded-[8px] font-medium text-sm transition-all ${
            selectedResourceType === null
              ? "bg-[#00843D] text-white shadow-md"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
          }`}
        >
          Todos
        </button>
        <button
          onClick={() => setSelectedResourceType("Espacio")}
          className={`flex items-center gap-2 px-4 py-2 rounded-[8px] font-medium text-sm transition-all ${
            selectedResourceType === "Espacio"
              ? "bg-[#00843D] text-white shadow-md"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
          }`}
        >
          <Building2 className="w-4 h-4" />
          Espacios
        </button>
        <button
          onClick={() => setSelectedResourceType("Equipo")}
          className={`flex items-center gap-2 px-4 py-2 rounded-[8px] font-medium text-sm transition-all ${
            selectedResourceType === "Equipo"
              ? "bg-[#00843D] text-white shadow-md"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
          }`}
        >
          <Package className="w-4 h-4" />
          Equipos
        </button>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredResources.map((resource) => (
          <div
            key={resource.id}
            className={`bg-white border-2 rounded-[12px] p-5 transition-all ${
              resource.disponible
                ? "border-gray-200 hover:border-[#00843D] hover:shadow-lg cursor-pointer"
                : "border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed"
            }`}
            onClick={() => {
              if (resource.disponible) {
                setSelectedResource(resource);
                setCurrentView("newRequest");
              }
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-3 rounded-[8px] ${
                resource.tipo === "Espacio" ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"
              }`}>
                {resource.tipo === "Espacio" ? <Building2 className="w-6 h-6" /> : <Package className="w-6 h-6" />}
              </div>
              {!resource.disponible && (
                <span className="px-2 py-1 bg-red-100 text-red-600 text-[10px] font-bold uppercase rounded-full">
                  No disponible
                </span>
              )}
            </div>
            <h3 className="font-bold text-gray-900 mb-2">{resource.nombre}</h3>
            <div className="space-y-1.5">
              {resource.capacidad && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Users className="w-3.5 h-3.5" />
                  Capacidad: {resource.capacidad} personas
                </div>
              )}
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <MapPin className="w-3.5 h-3.5" />
                {resource.ubicacion}
              </div>
            </div>
            {resource.disponible && (
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-end text-[#00843D] text-sm font-bold">
                Solicitar
                <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-[12px] p-12 text-center">
          <Inbox className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No se encontraron recursos con los filtros aplicados.</p>
        </div>
      )}
    </div>
  );

  // Render New Request View
  const renderNewRequestView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Nueva Solicitud</h2>
          <p className="text-gray-500 mt-1">Completa el formulario para solicitar un recurso institucional.</p>
        </div>
        {selectedResource && (
          <button
            onClick={() => {
              setSelectedResource(null);
              setCurrentView("home");
            }}
            className="text-gray-500 hover:text-gray-700 text-sm font-medium"
          >
            ← Volver a recursos
          </button>
        )}
      </div>

      {!selectedResource ? (
        <div className="bg-white border-2 border-dashed border-gray-300 rounded-[12px] p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-700 mb-2">Selecciona un Recurso</h3>
          <p className="text-gray-500 mb-6">Dirígete a la sección de Inicio para explorar y seleccionar el recurso que deseas solicitar.</p>
          <button
            onClick={() => setCurrentView("home")}
            className="px-6 py-2.5 bg-[#00843D] text-white font-medium rounded-[8px] hover:bg-[#006a31] transition-all shadow-md"
          >
            Ir a Recursos
          </button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-[12px] shadow-sm overflow-hidden">
          {/* Resource Header */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-[8px] ${
                selectedResource.tipo === "Espacio" ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"
              }`}>
                {selectedResource.tipo === "Espacio" ? <Building2 className="w-6 h-6" /> : <Package className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="font-bold text-gray-900">{selectedResource.nombre}</h3>
                <p className="text-sm text-gray-500">{selectedResource.ubicacion}</p>
              </div>
            </div>
          </div>

          {/* Request Form */}
          <form onSubmit={handleSubmitRequest} className="p-6 space-y-6">
            {/* Start Date & Time */}
            <div className="p-4 bg-gray-50/50 border border-gray-200 rounded-[12px] space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <CalendarIcon className="w-4 h-4 text-[#00843D]" />
                <h4 className="text-sm font-bold text-gray-700">Fecha y Hora de Inicio</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Fecha</label>
                  <input
                    type="date"
                    name="fechaInicio"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-[8px] text-sm outline-none focus:ring-2 focus:ring-[#00843D]/20"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Hora</label>
                  <input
                    type="time"
                    name="horaInicio"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-[8px] text-sm outline-none focus:ring-2 focus:ring-[#00843D]/20"
                  />
                </div>
              </div>
            </div>

            {/* Return Date & Time */}
            <div className="p-4 bg-gray-50/50 border border-gray-200 rounded-[12px] space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-[#00843D]" />
                <h4 className="text-sm font-bold text-gray-700">Fecha y Hora de Devolución</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Fecha</label>
                  <input
                    type="date"
                    name="fechaDevolucion"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-[8px] text-sm outline-none focus:ring-2 focus:ring-[#00843D]/20"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Hora</label>
                  <input
                    type="time"
                    name="horaDevolucion"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-[8px] text-sm outline-none focus:ring-2 focus:ring-[#00843D]/20"
                  />
                </div>
              </div>
            </div>

            {/* Equipment Warning */}
            {selectedResource.tipo === "Equipo" && (
              <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-[8px]">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700 leading-relaxed">
                  <span className="font-bold">Importante:</span> Favor de respetar el horario de devolución para evitar sanciones.
                </p>
              </div>
            )}

            {/* Motivo */}
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-700">Motivo de la Solicitud *</label>
              <textarea
                name="motivo"
                rows={4}
                required
                placeholder="Describe el propósito para el cual necesitas este recurso..."
                className="w-full px-3 py-2 border border-gray-200 rounded-[8px] text-sm outline-none resize-none focus:ring-2 focus:ring-[#00843D]/20"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setSelectedResource(null);
                  setCurrentView("home");
                }}
                disabled={isSubmitting}
                className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 bg-[#00843D] text-white text-sm font-bold rounded-[8px] hover:bg-[#006a31] transition-all shadow-lg shadow-[#00843D]/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSubmitting ? "Enviando..." : "Enviar Solicitud"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );

  // Render History View
  const renderHistoryView = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Mi Historial de Solicitudes</h2>
        <p className="text-gray-500 mt-1">Revisa el estado de tus solicitudes pasadas y actuales.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-[12px] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase">ID</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase">Recurso</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase">Tipo</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase">Horario</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {userRequests.length > 0 ? (
                userRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-gray-400">#{request.id}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-gray-900">{request.recurso}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        request.tipo === "Espacio" ? "bg-purple-50 text-purple-600" : "bg-blue-50 text-blue-600"
                      }`}>
                        {request.tipo === "Espacio" ? <Building2 className="w-2.5 h-2.5" /> : <Package className="w-2.5 h-2.5" />}
                        {request.tipo}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-700 font-medium">{request.fecha_inicio}</span>
                        <span className="text-xs text-gray-400">{request.hora_inicio} - {request.hora_devolucion}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        request.estado === "Pendiente" ? "bg-yellow-100 text-yellow-700" :
                        request.estado === "Aprobada" ? "bg-green-100 text-green-700" :
                        request.estado === "Rechazada" || request.estado === "Cancelada" ? "bg-red-100 text-red-700" :
                        request.estado === "En préstamo" ? "bg-blue-100 text-blue-700" :
                        "bg-[#00843D]/10 text-[#00843D]"
                      }`}>
                        {request.estado === "Aprobada" && <CheckCircle2 className="w-3 h-3" />}
                        {request.estado === "Rechazada" && <XCircle className="w-3 h-3" />}
                        {request.estado === "Cancelada" && <Ban className="w-3 h-3" />}
                        {request.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {/* Visualizar - Always enabled */}
                        <button
                          onClick={() => setViewingRequest(request)}
                          className="p-1.5 text-gray-400 hover:text-[#00843D] hover:bg-[#00843D]/5 rounded-md transition-all"
                          title="Visualizar"
                        >
                          <Eye className="w-4.5 h-4.5" />
                        </button>
                        
                        {/* Modificar - Only enabled when Pendiente */}
                        <button
                          onClick={() => request.estado === "Pendiente" && setEditingRequest(request)}
                          disabled={request.estado !== "Pendiente"}
                          className={`p-1.5 rounded-md transition-all ${
                            request.estado === "Pendiente"
                              ? "text-gray-400 hover:text-[#007A33] hover:bg-[#007A33]/5 cursor-pointer"
                              : "text-gray-300 cursor-not-allowed"
                          }`}
                          title={request.estado === "Pendiente" ? "Editar" : "No disponible"}
                        >
                          <Pencil className="w-4.5 h-4.5" />
                        </button>
                        
                        {/* Cancelar - Only enabled when Pendiente */}
                        <button
                          onClick={() => request.estado === "Pendiente" && setCancelingRequest(request)}
                          disabled={request.estado !== "Pendiente"}
                          className={`p-1.5 rounded-md transition-all ${
                            request.estado === "Pendiente"
                              ? "text-red-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              : "text-gray-300 cursor-not-allowed"
                          }`}
                          title={request.estado === "Pendiente" ? "Cancelar" : "No disponible"}
                        >
                          <Power className="w-4.5 h-4.5" />
                        </button>
                        
                        {/* Motivo Rechazo - Only enabled when Rechazada */}
                        <button
                          onClick={() => request.estado === "Rechazada" && request.motivo_rechazo && setViewRejectionRequest(request)}
                          disabled={request.estado !== "Rechazada" || !request.motivo_rechazo}
                          className={`p-1.5 rounded-md transition-all ${
                            request.estado === "Rechazada" && request.motivo_rechazo
                              ? "text-red-600 hover:bg-red-50 cursor-pointer"
                              : "text-gray-300 cursor-not-allowed"
                          }`}
                          title={request.estado === "Rechazada" ? "Ver Motivo de Rechazo" : "No disponible"}
                        >
                          <AlertTriangle className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <Inbox className="w-12 h-12 text-gray-200" />
                      <p className="text-gray-500 font-medium">No tienes solicitudes registradas.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Render Profile View
  const renderProfileView = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Mi Perfil</h2>
        <p className="text-gray-500 mt-1">Actualiza tu información de contacto y seguridad.</p>
      </div>

      {/* User Info Card */}
      <div className="bg-white border border-gray-200 rounded-[12px] shadow-sm p-6">
        <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
          <div className="w-16 h-16 bg-[#00843D]/10 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-[#00843D]" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{user.name}</h3>
            <p className="text-sm text-gray-500">{user.role}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Correo Institucional</label>
            <p className="text-sm font-medium text-gray-900">{user.email}</p>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Matrícula / ID</label>
            <p className="text-sm font-medium text-gray-900">{user.id}</p>
          </div>
        </div>
      </div>

      {/* Update Form */}
      <div className="bg-white border border-gray-200 rounded-[12px] shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="text-sm font-bold text-gray-900">Actualizar Información</h3>
        </div>

        <form onSubmit={handleUpdateProfile} className="p-6 space-y-8">
          {/* Phone Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Phone className="w-4 h-4 text-[#00843D]" />
              <h4 className="text-sm font-bold text-gray-700">Teléfono de Contacto</h4>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-600">Número de Teléfono</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="777 123 4567"
                className="w-full md:w-2/3 px-4 py-2.5 border border-gray-200 rounded-[8px] text-sm outline-none focus:ring-2 focus:ring-[#00843D]/20 transition-all"
              />
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200"></div>

          {/* Password Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Lock className="w-4 h-4 text-[#00843D]" />
              <h4 className="text-sm font-bold text-gray-700">Cambiar Contraseña</h4>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-600">Contraseña Actual</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña actual"
                  className="w-full md:w-2/3 py-2.5 border border-gray-200 rounded-[8px] text-sm outline-none focus:ring-2 focus:ring-[#00843D]/20 transition-all px-[16px] py-[10px]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-600">Nueva Contraseña</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full md:w-2/3 px-4 py-2.5 border border-gray-200 rounded-[8px] text-sm outline-none focus:ring-2 focus:ring-[#00843D]/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-600">Confirmar Nueva Contraseña</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite la nueva contraseña"
                  className="w-full md:w-2/3 px-4 py-2.5 border border-gray-200 rounded-[8px] text-sm outline-none focus:ring-2 focus:ring-[#00843D]/20 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="flex items-center gap-2 px-8 py-2.5 bg-[#00843D] text-white text-sm font-bold rounded-[8px] hover:bg-[#006a31] transition-all shadow-lg shadow-[#00843D]/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isUpdatingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
              {isUpdatingProfile ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {renderSidebar()}
      
      <div className="ml-64 p-8">
        <div className="max-w-7xl mx-auto">
          {currentView === "home" && renderHomeView()}
          {currentView === "newRequest" && renderNewRequestView()}
          {currentView === "history" && renderHistoryView()}
          {currentView === "profile" && renderProfileView()}
        </div>
      </div>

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
                      <AlertTriangle className="w-5 h-5 text-red-600" />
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
                  <p className="text-xs text-gray-500 mt-2">ID</p>
                  <p className="text-sm font-bold text-gray-900">#{viewRejectionRequest.id}</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-gray-700">Motivo del Rechazo</label>
                  <div className="bg-red-50 border border-red-200 rounded-[12px] p-4">
                    <p className="text-sm text-gray-700 leading-relaxed">{viewRejectionRequest.motivo_rechazo || "Sin motivo especificado"}</p>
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

        {/* View Details Modal */}
        {viewingRequest && (
          <div className="fixed inset-0 z-[125] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingRequest(null)}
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
                <button onClick={() => setViewingRequest(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Folio</label>
                    <p className="text-sm font-bold text-gray-900">#{viewingRequest.id}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Estado</label>
                    <p className="text-sm font-bold text-gray-900">{viewingRequest.estado}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Recurso</label>
                    <p className="text-sm font-bold text-gray-900">{viewingRequest.recurso}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Tipo</label>
                    <p className="text-sm text-gray-700">{viewingRequest.tipo}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Fecha de uso</label>
                    <p className="text-sm text-gray-700">{viewingRequest.fecha_inicio}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hora de inicio</label>
                    <p className="text-sm text-gray-700">{viewingRequest.hora_inicio}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Fecha de finalización</label>
                    <p className="text-sm text-gray-700">{viewingRequest.fecha_devolucion}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Hora de finalización</label>
                    <p className="text-sm text-gray-700">{viewingRequest.hora_devolucion}</p>
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Motivo</label>
                    <p className="text-sm text-gray-700">{viewingRequest.purpose || "Sin descripción"}</p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => setViewingRequest(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-[12px] font-bold hover:bg-gray-200 transition-all"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Edit Modal */}
        {editingRequest && (
          <div className="fixed inset-0 z-[125] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingRequest(null)}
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
                <button onClick={() => setEditingRequest(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleUpdateUserRequest} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Recurso</label>
                    <input 
                      type="text"
                      value={editingRequest.recurso}
                      disabled
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm bg-gray-50 text-gray-600"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Tipo</label>
                    <input 
                      type="text"
                      value={editingRequest.tipo}
                      disabled
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm bg-gray-50 text-gray-600"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Fecha de Inicio</label>
                    <input 
                      name="fechaInicio"
                      type="text"
                      defaultValue={editingRequest.fechaInicio}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Hora de Inicio</label>
                    <input 
                      name="horaInicio"
                      type="text"
                      defaultValue={editingRequest.horaInicio}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Hora de Devolución</label>
                    <input 
                      name="horaDevolucion"
                      type="text"
                      defaultValue={editingRequest.horaDevolucion}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none"
                    />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-sm font-bold text-gray-700">Motivo</label>
                    <textarea 
                      name="motivo"
                      defaultValue={editingRequest.purpose}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-200 rounded-[12px] text-sm focus:ring-2 focus:ring-[#007A33]/20 outline-none resize-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setEditingRequest(null)}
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
        {cancelingRequest && (
          <div className="fixed inset-0 z-[125] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCancelingRequest(null)}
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
                      ¿Estás seguro que deseas cancelar la solicitud <span className="font-bold text-gray-900">{cancelingRequest.recurso}</span>?
                    </p>
                    <p className="text-xs text-red-600 font-medium">Esta acción no se puede deshacer.</p>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setCancelingRequest(null)}
                    className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-[12px] font-bold hover:bg-gray-200 transition-all"
                  >
                    No, mantener
                  </button>
                  <button
                    onClick={handleCancelUserRequest}
                    className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-[12px] font-bold hover:bg-red-700 transition-all"
                  >
                    Sí, cancelar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}