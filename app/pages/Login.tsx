import React, { useState } from "react";
import { Eye, EyeOff, Lock, Mail, ChevronRight, AlertCircle } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { AuthCard } from "../components/AuthCard";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    // Simulate login API call
    setTimeout(async () => {
      const success = await login(email, password);
      
      setLoading(false);
      
      if (success) {
        // Check user role and navigate accordingly
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const user = JSON.parse(storedUser);
          // Admin → Reservations (landing page)
          // Personal/Estudiante → Applicant Portal
          if (user.role === "Administrador") {
            navigate("/reservations");
          } else {
            navigate("/portal");
          }
        }
      } else {
        setError(true);
      }
    }, 1200);
  };

  return (
    <AuthCard
      footer={
        <div className="space-y-1">
          <p>© {new Date().getFullYear()} Universidad Tecnológica del Estado de Morelos</p>
          <p className="text-xs opacity-70">Dirección de Tecnologías de la Información</p>
        </div>
      }
    >
      {/* Branding */}
      <div className="flex flex-col items-center mb-10">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-gray-100"
        >
          <ImageWithFallback 
            src="https://images.unsplash.com/photo-1657242700848-68ea132c9966?q=80&w=200" 
            alt="UTEZ Logo" 
            className="w-14 h-14 object-contain"
          />
        </motion.div>
        <h1 className="text-2xl font-bold text-gray-900 text-center tracking-tight">
          Bienvenido al Sistema de Recursos
        </h1>
        <p className="text-gray-500 text-center mt-2 text-sm">
          Ingresa tus credenciales institucionales para continuar
        </p>
      </div>

      {/* Error Message */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 overflow-hidden"
          >
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-[12px] text-red-600 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="font-medium">Correo o contraseña incorrectos</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 ml-1" htmlFor="email">
            Correo Institucional
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-[#00843D] transition-colors" />
            </div>
            <input
              id="email"
              type="email"
              required
              placeholder="correo@utez.edu.mx"
              className="block w-full pl-11 pr-4 py-3 bg-[#f8fafc] border border-gray-200 rounded-[12px] text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between ml-1">
            <label className="text-sm font-semibold text-gray-700" htmlFor="password">
              Contraseña
            </label>
          </div>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-[#00843D] transition-colors" />
            </div>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              placeholder="••••••••"
              className="block w-full pl-11 pr-12 py-3 bg-[#f8fafc] border border-gray-200 rounded-[12px] text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#00843D] hover:bg-[#006b31] text-white font-bold py-3.5 px-4 rounded-[12px] transition-all transform active:scale-[0.99] disabled:opacity-70 flex items-center justify-center gap-2 shadow-lg shadow-[#00843D]/20 cursor-pointer mt-2"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Iniciar Sesión
              <ChevronRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 text-center">
        <Link 
          to="/forgot-password" 
          className="text-gray-500 hover:text-[#00843D] text-sm font-medium transition-colors duration-200 underline-offset-4 hover:underline"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>
    </AuthCard>
  );
}