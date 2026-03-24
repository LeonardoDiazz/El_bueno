import React, { useState, useEffect } from "react";
import { 
  User, 
  Mail, 
  Phone, 
  Shield, 
  Camera,
  Save,
  Lock,
  ChevronRight,
  Eye,
  EyeOff,
  AlertCircle,
  Key
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "../components/DashboardLayout";
import { toast, Toaster } from "sonner";

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  
  const [user, setUser] = useState({
    name: "Cargando...",
    email: "correo@utez.edu.mx",
    role: "Estudiante",
    phone: "777 123 4567",
    initials: "U"
  });

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: ""
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser({
        name: parsedUser.name || "Usuario",
        email: parsedUser.email || "correo@utez.edu.mx",
        role: parsedUser.role || "Estudiante",
        phone: parsedUser.phone || "",
        initials: parsedUser.initials || parsedUser.name?.charAt(0) || "U"
      });
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwords.new && passwords.new !== passwords.confirm) {
      toast.error("La nueva contraseña no coincide con la confirmación.");
      return;
    }

    // In a real app, we would call an API here
    toast.success("¡Perfil actualizado con éxito!", {
      description: "Tus cambios han sido guardados en el sistema institucional.",
      duration: 5000,
    });
    
    setIsEditing(false);
    setPasswords({ current: "", new: "", confirm: "" });
  };

  return (
    <DashboardLayout>
      <Toaster position="top-right" richColors />
      <div className="max-w-5xl mx-auto pb-16">
        <div className="mb-10">
          <h1 className="text-2xl font-bold text-gray-900">Configuración de Perfil</h1>
          <p className="text-gray-500 mt-1">Gestiona tu información personal y seguridad de la cuenta.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Profile Sidebar */}
          <div className="space-y-8">
            <div className="bg-white p-10 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center text-center sticky top-24">
              <div className="relative group mb-8">
                <div className="w-40 h-40 bg-[#00843D]/10 rounded-[2.5rem] flex items-center justify-center text-[#00843D] text-5xl font-black border-4 border-white shadow-2xl overflow-hidden relative group-hover:scale-105 transition-transform duration-500">
                  {user.initials || user.name.charAt(0)}
                  <button className="absolute inset-0 bg-[#00843D]/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center text-white gap-2">
                    <Camera className="w-8 h-8" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Cambiar Foto</span>
                  </button>
                </div>
                <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-green-500 border-4 border-white rounded-2xl shadow-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                </div>
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">{user.name}</h2>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#00843D]/10 text-[#00843D] rounded-full text-[10px] font-black uppercase tracking-widest border border-[#00843D]/20">
                  <Shield className="w-3 h-3" />
                  {user.role}
                </div>
              </div>

              <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-100 to-transparent my-10" />
              
              <div className="w-full space-y-6">
                <div className="flex flex-col gap-1 text-left">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Correo Electrónico</span>
                  <span className="text-sm text-gray-700 font-bold truncate">{user.email}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col gap-1 items-start">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Estado</span>
                    <span className="text-xs text-green-600 font-black">ACTIVO</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col gap-1 items-start">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Miembro</span>
                    <span className="text-xs text-gray-700 font-black">SEP 2024</span>
                  </div>
                </div>
              </div>
            </div>

            {user.role !== "Administrador" && (
              <div className="bg-[#00843D] p-8 rounded-2xl text-white shadow-2xl shadow-[#00843D]/30 relative overflow-hidden group">
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
                      <Shield className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="font-black text-sm uppercase tracking-widest">Protección de Datos</h3>
                  </div>
                  <p className="text-white/80 text-xs leading-relaxed font-medium">
                    Tu información personal está protegida bajo la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
                  </p>
                </div>
                <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                <Shield className="absolute -bottom-4 -right-4 w-24 h-24 text-white/5 rotate-12" />
              </div>
            )}
          </div>

          {/* Edit Form */}
          <div className="lg:col-span-2 space-y-8">
            <form onSubmit={handleSave} className="space-y-6 md:space-y-8">
              {/* Personal Data Section */}
              <div className="bg-white p-5 md:p-8 lg:p-10 rounded-2xl border border-gray-100 shadow-sm space-y-6 md:space-y-10">
                <div className="flex items-center justify-between border-b border-gray-50 pb-4 md:pb-6">
                  <h3 className="text-lg md:text-xl font-bold text-gray-900 flex items-center gap-2 md:gap-3">
                    <div className="p-1.5 md:p-2 bg-[#00843D]/10 rounded-lg">
                      <User className="w-4 md:w-5 h-4 md:h-5 text-[#00843D]" />
                    </div>
                    Datos Personales
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-8">
                  <div className="space-y-3 md:space-y-4">
                    <label className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                      <User className="w-3.5 md:w-4 h-3.5 md:h-4" />
                      Nombre Completo
                    </label>
                    <div className="relative group">
                      <input
                        type="text"
                        disabled
                        value={user.name}
                        className="block w-full px-4 md:px-5 py-4 md:py-5 bg-gray-50 border border-gray-100 rounded-xl text-gray-600 cursor-not-allowed font-bold transition-all text-sm md:text-base"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3 md:space-y-4">
                    <label className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                      <Mail className="w-3.5 md:w-4 h-3.5 md:h-4" />
                      Correo Institucional
                    </label>
                    <div className="relative group">
                      <input
                        type="email"
                        disabled
                        value={user.email}
                        className="block w-full px-4 md:px-5 py-4 md:py-5 bg-gray-50 border border-gray-100 rounded-xl text-gray-600 cursor-not-allowed font-bold transition-all text-sm md:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 md:space-y-4 sm:col-span-2 lg:col-span-1">
                    <label className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                      <Phone className="w-3.5 md:w-4 h-3.5 md:h-4" />
                      Teléfono de Contacto
                    </label>
                    <div className="relative group">
                      <input
                        type="tel"
                        placeholder="777 000 0000"
                        className="block w-full px-4 md:px-5 py-4 md:py-5 bg-white border-2 border-gray-100 rounded-xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all font-bold hover:border-[#00843D]/30 text-sm md:text-base"
                        value={user.phone}
                        onChange={(e) => setUser({...user, phone: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Section */}
              <div className="bg-white p-5 md:p-8 lg:p-10 rounded-2xl border border-gray-100 shadow-sm space-y-6 md:space-y-10">
                <div className="flex items-center justify-between border-b border-gray-50 pb-4 md:pb-6">
                  <h3 className="text-lg md:text-xl font-bold text-gray-900 flex items-center gap-2 md:gap-3">
                    <div className="p-1.5 md:p-2 bg-[#00843D]/10 rounded-lg">
                      <Key className="w-4 md:w-5 h-4 md:h-5 text-[#00843D]" />
                    </div>
                    Seguridad y Contraseña
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-8">
                  <div className="space-y-3 md:space-y-4 sm:col-span-2 lg:col-span-1">
                    <label className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                      <Lock className="w-3.5 md:w-4 h-3.5 md:h-4" />
                      Contraseña Actual
                    </label>
                    <div className="relative group">
                      <input
                        type={showCurrentPass ? "text" : "password"}
                        placeholder="••••••••"
                        className="block w-full px-4 md:px-5 pr-12 md:pr-14 py-4 md:py-5 bg-white border-2 border-gray-100 rounded-xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all font-bold hover:border-[#00843D]/30 text-sm md:text-base"
                        value={passwords.current}
                        onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPass(!showCurrentPass)}
                        className="absolute inset-y-0 right-0 pr-4 md:pr-5 flex items-center text-gray-400 hover:text-[#00843D] transition-colors"
                      >
                        {showCurrentPass ? <EyeOff className="h-4 md:h-5 w-4 md:w-5" /> : <Eye className="h-4 md:h-5 w-4 md:w-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 md:space-y-4">
                    <label className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                      <Lock className="w-3.5 md:w-4 h-3.5 md:h-4" />
                      Nueva Contraseña
                    </label>
                    <div className="relative group">
                      <input
                        type={showNewPass ? "text" : "password"}
                        placeholder="Nueva contraseña"
                        className="block w-full px-4 md:px-5 pr-12 md:pr-14 py-4 md:py-5 bg-white border-2 border-gray-100 rounded-xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all font-bold hover:border-[#00843D]/30 text-sm md:text-base"
                        value={passwords.new}
                        onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute inset-y-0 right-0 pr-4 md:pr-5 flex items-center text-gray-400 hover:text-[#00843D] transition-colors"
                      >
                        {showNewPass ? <EyeOff className="h-4 md:h-5 w-4 md:w-5" /> : <Eye className="h-4 md:h-5 w-4 md:w-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 md:space-y-4">
                    <label className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                      <Lock className="w-3.5 md:w-4 h-3.5 md:h-4" />
                      Confirmar Contraseña
                    </label>
                    <div className="relative group">
                      <input
                        type={showConfirmPass ? "text" : "password"}
                        placeholder="Confirmar contraseña"
                        className="block w-full px-4 md:px-5 pr-12 md:pr-14 py-4 md:py-5 bg-white border-2 border-gray-100 rounded-xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all font-bold hover:border-[#00843D]/30 text-sm md:text-base"
                        value={passwords.confirm}
                        onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                        className="absolute inset-y-0 right-0 pr-4 md:pr-5 flex items-center text-gray-400 hover:text-[#00843D] transition-colors"
                      >
                        {showConfirmPass ? <EyeOff className="h-4 md:h-5 w-4 md:w-5" /> : <Eye className="h-4 md:h-5 w-4 md:w-5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2 md:pt-4">
                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 md:gap-3 w-full md:w-auto px-8 md:px-12 py-4 md:py-5 bg-[#00843D] text-white rounded-xl md:rounded-2xl font-black text-base md:text-lg hover:bg-[#006b31] transition-all shadow-2xl shadow-[#00843D]/30 transform hover:-translate-y-1 active:scale-95"
                >
                  <Save className="w-5 md:w-6 h-5 md:h-6" />
                  Actualizar Información
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}