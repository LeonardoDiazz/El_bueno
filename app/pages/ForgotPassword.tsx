import React, { useState } from "react";
import { Mail, Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { AuthCard } from "../components/AuthCard";

type Step = "identity" | "verification" | "success";

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>("identity");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setStep("verification");
    }, 1200);
  };

  const handleStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Simulation logic
    setTimeout(() => {
      if (newPassword !== confirmPassword || code.length < 6) {
        setError("El código ha expirado o las contraseñas no coinciden.");
        setLoading(false);
        return;
      }

      setLoading(false);
      setStep("success");
      
      // Redirect after 3 seconds
      setTimeout(() => {
        navigate("/");
      }, 3000);
    }, 1500);
  };

  return (
    <AuthCard
      footer={
        <Link to="/" className="inline-flex items-center text-[#64748b] hover:text-[#00843D] transition-colors group">
          <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
          Volver al Inicio de Sesión
        </Link>
      }
    >
      <AnimatePresence mode="wait">
        {step === "identity" && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-[#00843D]/10 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Mail className="w-8 h-8 text-[#00843D]" />
              </div>
              <h1 className="text-[#1e293b] text-xl font-semibold mb-2">Recuperar Contraseña</h1>
              <p className="text-[#64748b]">Introduce tu correo institucional para recibir un código de verificación.</p>
            </div>

            <form onSubmit={handleStep1} className="space-y-6">
              <div>
                <label className="block text-[#1e293b] font-medium mb-1.5" htmlFor="email">
                  Correo Institucional
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-[#94a3b8] group-focus-within:text-[#00843D] transition-colors" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="ej. shanny.ramos@utez.edu.mx"
                    className="block w-full pl-10 pr-3 py-2.5 bg-white border border-[#e2e8f0] rounded-lg text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] transition-all"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#00843D] hover:bg-[#006a31] text-white font-semibold py-3 px-4 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2 shadow-lg shadow-[#00843D]/20 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  "Enviar Código"
                )}
              </button>
            </form>
          </motion.div>
        )}

        {step === "verification" && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-[#00843D]/10 rounded-full flex items-center justify-center mb-4 mx-auto">
                <ShieldCheck className="w-8 h-8 text-[#00843D]" />
              </div>
              <h1 className="text-[#1e293b] text-xl font-semibold mb-2">Restablecer Credenciales</h1>
              <p className="text-[#64748b]">Ingresa el código enviado a tu correo (Vigencia: 15 min).</p>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3 text-red-600 text-sm"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}

            <form onSubmit={handleStep2} className="space-y-5">
              <div>
                <label className="block text-[#1e293b] font-medium mb-1.5" htmlFor="code">
                  Código de Verificación
                </label>
                <input
                  id="code"
                  type="text"
                  required
                  maxLength={6}
                  placeholder="000000"
                  className="block w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-lg text-[#1e293b] text-center text-2xl tracking-[0.5em] font-mono focus:outline-none focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] transition-all"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
                />
              </div>

              <div>
                <label className="block text-[#1e293b] font-medium mb-1.5" htmlFor="new-password">
                  Nueva Contraseña
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-[#94a3b8] group-focus-within:text-[#00843D] transition-colors" />
                  </div>
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    required
                    className="block w-full pl-10 pr-10 py-2.5 bg-white border border-[#e2e8f0] rounded-lg text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] transition-all"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#94a3b8]"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[#1e293b] font-medium mb-1.5" htmlFor="confirm-password">
                  Confirmar Contraseña
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-[#94a3b8] group-focus-within:text-[#00843D] transition-colors" />
                  </div>
                  <input
                    id="confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    className="block w-full pl-10 pr-3 py-2.5 bg-white border border-[#e2e8f0] rounded-lg text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] transition-all"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider">Requisitos:</p>
                <ul className="text-xs text-[#64748b] list-disc list-inside">
                  <li>Mín. 8 caracteres</li>
                  <li>Mayúscula, número y símbolo</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#00843D] hover:bg-[#006a31] text-white font-semibold py-3 px-4 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2 shadow-lg shadow-[#00843D]/20 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  "Actualizar Contraseña"
                )}
              </button>
            </form>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-8 text-center"
          >
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 mx-auto border-4 border-white shadow-sm">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-[#1e293b] text-2xl font-bold mb-3">¡Listo!</h1>
            <div className="bg-green-50 border border-green-100 rounded-lg p-4 text-green-700">
              <p className="font-medium">Contraseña actualizada exitosamente.</p>
              <p className="text-sm mt-1 opacity-80">Redirigiendo al Login...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthCard>
  );
}
