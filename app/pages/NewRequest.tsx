import React, { useState, useMemo } from "react";
import { 
  Search, 
  Calendar, 
  Clock, 
  Info, 
  CheckCircle2, 
  Building2, 
  Package, 
  ChevronRight,
  ChevronLeft,
  X,
  Plus
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "../components/DashboardLayout";
import { useNavigate, useSearchParams } from "react-router";
import { toast, Toaster } from "sonner";

interface Resource {
  id: string;
  name: string;
  type: "space" | "equipment";
  permite_estudiantes: boolean;
  description: string;
  location: string;
}

const resources: Resource[] = [
  { id: "1", name: "Auditorio Principal", type: "space", permite_estudiantes: true, description: "Capacidad para 200 personas, proyector y sonido.", location: "Edificio A" },
  { id: "2", name: "Laboratorio de Cómputo 3", type: "space", permite_estudiantes: false, description: "25 equipos con software de diseño.", location: "Edificio B" },
  { id: "3", name: "Sala de Juntas", type: "space", permite_estudiantes: true, description: "Capacidad 12 personas, pantalla Smart TV.", location: "Edificio C" },
  { id: "4", name: "Laptop Dell Inspiron 15", type: "equipment", permite_estudiantes: true, description: "Procesador i7, 16GB RAM.", location: "Almacén TI" },
  { id: "5", name: "Proyector Epson X41", type: "equipment", permite_estudiantes: true, description: "3600 lúmenes, HDMI/VGA.", location: "Almacén TI" },
  { id: "6", name: "Cámara Canon EOS 90D", type: "equipment", permite_estudiantes: true, description: "Lente 18-135mm, 4K.", location: "Almacén TI" },
  { id: "7", name: "Cancha de Futbol 7", type: "space", permite_estudiantes: true, description: "Pasto sintético.", location: "Zona Deportiva" },
];

export default function NewRequest() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : { name: "Usuario", role: "Estudiante" };
  const isStudent = user.role === "Estudiante";

  const [step, setStep] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [formData, setFormData] = useState({
    date: "",
    startTime: "",
    endTime: "",
    reason: ""
  });

  const filteredResources = useMemo(() => {
    return resources.filter(res => {
      const matchesSearch = res.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          res.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = !isStudent || res.permite_estudiantes;
      const matchesType = searchParams.get("type") ? res.type === searchParams.get("type") : true;
      return matchesSearch && matchesRole && matchesType;
    });
  }, [searchTerm, isStudent, searchParams]);

  const handleNext = () => {
    if (step === 1 && selectedResource) setStep(2);
    else if (step === 2 && formData.date && formData.startTime && formData.endTime && formData.reason) {
      // Simulate submission
      toast.success("¡Solicitud enviada correctamente!", {
        description: "Tu solicitud ha sido registrada con folio #UTEZ-2026-042.",
        duration: 5000,
      });
      setTimeout(() => navigate("/request-history"), 2000);
    } else {
      toast.error("Por favor completa todos los campos requeridos.");
    }
  };

  return (
    <DashboardLayout>
      <Toaster position="top-right" richColors />
      <div className="max-w-4xl mx-auto pb-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Nueva Solicitud</h1>
            <p className="text-gray-500 mt-1">Completa los pasos para reservar un recurso.</p>
          </div>
          <div className="flex items-center gap-2">
            {[1, 2].map((i) => (
              <div 
                key={i} 
                className={`w-10 h-1 h-2 rounded-full transition-all duration-300 ${step >= i ? "bg-[#00843D] w-12" : "bg-gray-200"}`}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Search & Filter Info */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400 group-focus-within:text-[#00843D] transition-colors" />
                  </div>
                  <input
                    type="text"
                    placeholder="Buscar recurso por nombre o ubicación..."
                    className="block w-full pl-11 pr-4 py-3 bg-[#f8fafc] border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                {isStudent && (
                  <div className="flex items-center gap-2 text-xs text-[#00843D] bg-[#00843D]/5 p-2 px-3 rounded-lg border border-[#00843D]/10">
                    <Info className="w-4 h-4" />
                    Mostrando solo recursos autorizados para estudiantes.
                  </div>
                )}
              </div>

              {/* Resource List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredResources.map((res) => (
                  <div 
                    key={res.id}
                    onClick={() => setSelectedResource(res)}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col h-full ${
                      selectedResource?.id === res.id 
                      ? "border-[#00843D] bg-[#00843D]/5 shadow-md shadow-[#00843D]/5 ring-1 ring-[#00843D]" 
                      : "border-gray-100 bg-white hover:border-[#00843D]/30 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${res.type === 'space' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                        {res.type === 'space' ? <Building2 className="w-5 h-5" /> : <Package className="w-5 h-5" />}
                      </div>
                      {selectedResource?.id === res.id && (
                        <CheckCircle2 className="w-6 h-6 text-[#00843D]" />
                      )}
                    </div>
                    <h3 className="font-bold text-gray-900 mb-1">{res.name}</h3>
                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <Info className="w-3 h-3" />
                      {res.location}
                    </p>
                    <p className="text-sm text-gray-600 line-clamp-2 mt-auto">
                      {res.description}
                    </p>
                  </div>
                ))}
              </div>

              {filteredResources.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-300" />
                  </div>
                  <h3 className="text-gray-900 font-bold">No se encontraron resultados</h3>
                  <p className="text-gray-500 text-sm mt-1">Intenta con otra palabra clave o filtro.</p>
                </div>
              )}

              <div className="flex justify-end pt-4">
                <button
                  disabled={!selectedResource}
                  onClick={handleNext}
                  className="flex items-center gap-2 px-8 py-3 bg-[#00843D] text-white rounded-xl font-bold hover:bg-[#006b31] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#00843D]/20"
                >
                  Continuar
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Selected Resource Summary */}
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10 flex items-center gap-6">
                  <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
                    {selectedResource?.type === 'space' ? <Building2 className="w-8 h-8" /> : <Package className="w-8 h-8" />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{selectedResource?.name}</h2>
                    <p className="text-white/60 text-sm">{selectedResource?.location} • {selectedResource?.type === 'space' ? 'Espacio' : 'Equipo'}</p>
                  </div>
                  <button 
                    onClick={() => setStep(1)}
                    className="ml-auto p-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/60 hover:text-white transition-all text-xs flex items-center gap-1"
                  >
                    <X className="w-4 h-4" />
                    Cambiar
                  </button>
                </div>
              </div>

              {/* Form Details */}
              <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#00843D]" />
                      Fecha de Uso
                    </label>
                    <input
                      type="date"
                      className="block w-full px-4 py-3 bg-[#f8fafc] border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#00843D]" />
                        Inicio
                      </label>
                      <input
                        type="time"
                        className="block w-full px-4 py-3 bg-[#f8fafc] border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all"
                        value={formData.startTime}
                        onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#00843D]" />
                        Fin
                      </label>
                      <input
                        type="time"
                        className="block w-full px-4 py-3 bg-[#f8fafc] border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all"
                        value={formData.endTime}
                        onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Motivo de la solicitud</label>
                  <textarea
                    rows={4}
                    placeholder="Describe brevemente la actividad o uso que le darás al recurso..."
                    className="block w-full px-4 py-3 bg-[#f8fafc] border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00843D]/10 focus:border-[#00843D] transition-all resize-none"
                    value={formData.reason}
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    required
                  />
                </div>

                <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl text-amber-800 text-xs">
                  <Info className="w-5 h-5 shrink-0" />
                  <p>
                    <strong>Nota importante:</strong> Todas las solicitudes se registran en estado <strong>Pendiente</strong> y no podrán ser editadas una vez enviadas para revisión.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-2 px-6 py-3 text-gray-500 font-bold hover:text-gray-900 transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Atrás
                </button>
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-10 py-3 bg-[#00843D] text-white rounded-xl font-bold hover:bg-[#006b31] transition-all shadow-lg shadow-[#00843D]/20"
                >
                  Confirmar Solicitud
                  <CheckCircle2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
