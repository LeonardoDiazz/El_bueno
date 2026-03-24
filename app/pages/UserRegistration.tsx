import React, { useState } from "react";
import { 
  UserPlus, 
  Mail, 
  Phone, 
  Calendar, 
  BadgeCheck, 
  Users, 
  IdCard, 
  Lock, 
  Eye, 
  EyeOff,
  AlertCircle,
  ChevronRight,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast, Toaster } from "sonner";
import { useNavigate } from "react-router";
import { DashboardLayout } from "../components/DashboardLayout";

export default function UserRegistration() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  
  // Form State
  const [formData, setFormData] = useState({
    nombre: "",
    apellidos: "",
    fechaNacimiento: "",
    rol: "",
    tipoUsuario: "",
    identificador: "",
    correo: "",
    telefono: "",
  });

  // Validation States
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    // Age Validation (Min 17 years)
    if (formData.fechaNacimiento) {
      const birthDate = new Date(formData.fechaNacimiento);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (age < 17) {
        newErrors.fechaNacimiento = "Edad insuficiente (Mínimo 17 años).";
      }
    }

    // Email Validation (Mock already registered check)
    if (formData.correo === "admin@utez.edu.mx") {
      newErrors.correo = "Este correo ya se encuentra registrado.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    // Simulate API Call
    setTimeout(() => {
      setLoading(false);
      toast.success("Usuario registrado con éxito", {
        description: `Se ha creado la cuenta para ${formData.nombre} ${formData.apellidos}.`,
        className: "bg-white border-green-100 text-green-800",
      });
      // Reset form
      setFormData({
        nombre: "",
        apellidos: "",
        fechaNacimiento: "",
        rol: "",
        tipoUsuario: "",
        identificador: "",
        correo: "",
        telefono: "",
      });
      setPassword("");
    }, 1500);
  };

  return (
    <DashboardLayout>
      <Toaster position="top-right" expand={true} richColors />
      
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <UserPlus className="w-8 h-8 text-[#00843D]" />
              Registrar Nuevo Usuario
            </h1>
            <p className="text-gray-500 mt-1">Completa la información para dar de alta a un nuevo integrante.</p>
          </div>
          <button 
            onClick={() => navigate("/reservations")}
            className="text-gray-500 hover:text-gray-700 font-medium flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 lg:p-8 space-y-8">
              
              {/* Personal Info Section */}
              <section>
                <div className="flex items-center gap-2 mb-6 border-b border-gray-50 pb-2">
                  <BadgeCheck className="w-5 h-5 text-[#00843D]" />
                  <h2 className="font-semibold text-gray-800 uppercase tracking-wider text-sm">Información Personal</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Nombre *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ej. Juan"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] outline-none transition-all"
                      value={formData.nombre}
                      onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Apellidos *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ej. Pérez García"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] outline-none transition-all"
                      value={formData.apellidos}
                      onChange={(e) => setFormData({...formData, apellidos: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Fecha de Nacimiento *</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="date" 
                        required
                        className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all ${
                          errors.fechaNacimiento ? 'border-red-500 focus:ring-red-200' : 'border-gray-200 focus:ring-[#00843D]/20 focus:border-[#00843D]'
                        }`}
                        value={formData.fechaNacimiento}
                        onChange={(e) => setFormData({...formData, fechaNacimiento: e.target.value})}
                      />
                    </div>
                    <p className="text-xs text-gray-400">Mínimo 17 años.</p>
                    {errors.fechaNacimiento && (
                      <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-red-500 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.fechaNacimiento}
                      </motion.p>
                    )}
                  </div>
                </div>
              </section>

              {/* Institutional Data Section */}
              <section>
                <div className="flex items-center gap-2 mb-6 border-b border-gray-50 pb-2">
                  <Users className="w-5 h-5 text-[#00843D]" />
                  <h2 className="font-semibold text-gray-800 uppercase tracking-wider text-sm">Datos Institucionales</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Rol *</label>
                    <select 
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] outline-none bg-white transition-all appearance-none"
                      value={formData.rol}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({
                          ...formData, 
                          rol: val,
                          tipoUsuario: val === "admin" ? "" : formData.tipoUsuario
                        });
                      }}
                    >
                      <option value="">Selecciona un rol</option>
                      <option value="admin">Administrador</option>
                      <option value="user">Usuario solicitante</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Tipo de Usuario *</label>
                    <select 
                      required={formData.rol !== "admin"}
                      disabled={formData.rol === "admin"}
                      className={`w-full px-4 py-2.5 rounded-lg border outline-none transition-all ${
                        formData.rol === "admin" 
                          ? "bg-gray-100 cursor-not-allowed opacity-60 border-gray-200" 
                          : "bg-white border-gray-200 focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D]"
                      }`}
                      value={formData.tipoUsuario}
                      onChange={(e) => setFormData({...formData, tipoUsuario: e.target.value})}
                    >
                      <option value="">Selecciona tipo</option>
                      <option value="estudiante">Estudiante</option>
                      <option value="personal">Personal</option>
                    </select>
                    {formData.rol === "admin" && (
                      <p className="text-[10px] text-gray-400">No aplica para administradores</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Matrícula o Número de Empleado *</label>
                    <div className="relative">
                      <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="text" 
                        required
                        placeholder="Ej. 20213UT001"
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] outline-none transition-all"
                        value={formData.identificador}
                        onChange={(e) => setFormData({...formData, identificador: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Correo Institucional *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="email" 
                        required
                        placeholder="user@utez.edu.mx"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all ${
                          errors.correo ? 'border-red-500 focus:ring-red-200' : 'border-gray-200 focus:ring-[#00843D]/20 focus:border-[#00843D]'
                        }`}
                        value={formData.correo}
                        onChange={(e) => setFormData({...formData, correo: e.target.value})}
                      />
                    </div>
                    {errors.correo && (
                      <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-red-500 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.correo}
                      </motion.p>
                    )}
                  </div>
                </div>
              </section>

              {/* Security Section */}
              <section>
                <div className="flex items-center gap-2 mb-6 border-b border-gray-50 pb-2">
                  <Lock className="w-5 h-5 text-[#00843D]" />
                  <h2 className="font-semibold text-gray-800 uppercase tracking-wider text-sm">Contacto y Seguridad</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Teléfono *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="tel" 
                        required
                        pattern="[0-9]{10}"
                        placeholder="7771234567"
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] outline-none transition-all"
                        value={formData.telefono}
                        onChange={(e) => setFormData({...formData, telefono: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Contraseña *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-[#94a3b8]" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        className="block w-full pl-10 pr-10 py-2.5 bg-white border border-gray-200 rounded-lg text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] transition-all"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#94a3b8] hover:text-[#64748b]"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </section>

            </div>

            {/* Form Actions */}
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setFormData({
                    nombre: "",
                    apellidos: "",
                    fechaNacimiento: "",
                    rol: "",
                    tipoUsuario: "",
                    identificador: "",
                    correo: "",
                    telefono: "",
                  });
                  setPassword("");
                  setErrors({});
                  navigate(-1);
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-gray-600 font-semibold hover:bg-gray-200 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto bg-[#00843D] hover:bg-[#006a31] text-white font-bold px-8 py-2.5 rounded-lg shadow-lg shadow-[#00843D]/20 flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Registrar Usuario
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}