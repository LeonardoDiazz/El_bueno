import React from "react";
import { 
  Building2, 
  Package, 
  Clock, 
  ChevronRight, 
  Calendar,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router";
import { DashboardLayout } from "../components/DashboardLayout";

interface RequestCardProps {
  resource: string;
  type: "Espacio" | "Equipo";
  date: string;
  status: "Pendiente" | "Aprobada" | "Rechazada";
}

const RequestStatusBadge = ({ status }: { status: RequestCardProps["status"] }) => {
  const styles = {
    Pendiente: "bg-amber-50 text-amber-700 border-amber-100",
    Aprobada: "bg-green-50 text-green-700 border-green-100",
    Rechazada: "bg-red-50 text-red-700 border-red-100",
  };

  const icons = {
    Pendiente: <Clock className="w-3 h-3" />,
    Aprobada: <CheckCircle2 className="w-3 h-3" />,
    Rechazada: <AlertCircle className="w-3 h-3" />,
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
      {icons[status]}
      {status}
    </span>
  );
};

const ActionCard = ({ title, icon: Icon, to, color }: { title: string, icon: any, to: string, color: string }) => (
  <Link to={to} className="group">
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#00843D]/20 transition-all flex flex-col items-center text-center h-full"
    >
      <div className={`w-16 h-16 ${color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
        <Icon className="w-8 h-8 text-white" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm mb-6 leading-relaxed">Haz clic aquí para iniciar una nueva solicitud de {title.toLowerCase()}.</p>
      <div className="mt-auto flex items-center gap-2 text-[#00843D] font-semibold text-sm group-hover:gap-3 transition-all">
        Comenzar solicitud
        <ChevronRight className="w-4 h-4" />
      </div>
    </motion.div>
  </Link>
);

export default function ApplicantDashboard() {
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : { name: "Usuario", role: "Estudiante" };
  const firstName = user.name.split(' ')[0];

  const recentRequests: RequestCardProps[] = [
    { resource: "Auditorio Principal", type: "Espacio", date: "20 Mar, 2026", status: "Pendiente" },
    { resource: "Proyector Epson X41", type: "Equipo", date: "15 Mar, 2026", status: "Aprobada" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-10 pb-12">
        {/* Welcome Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900">Hola, {firstName}</h1>
          <p className="text-gray-500 mt-1 text-lg">¿Qué recurso necesitas hoy?</p>
        </motion.div>
        
        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <ActionCard 
            title="Reservar Espacio" 
            icon={Building2} 
            to="/new-request?type=space" 
            color="bg-gradient-to-br from-[#00843D] to-[#006b31]" 
          />
          <ActionCard 
            title="Solicitar Material/Equipo" 
            icon={Package} 
            to="/new-request?type=equipment" 
            color="bg-gradient-to-br from-blue-600 to-blue-800" 
          />
        </div>

        {/* Recent Status Section */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#00843D]" />
              <h2 className="font-bold text-gray-900">Estatus Reciente</h2>
            </div>
            <Link to="/request-history" className="text-[#00843D] text-sm font-semibold hover:underline flex items-center gap-1">
              Ver todo el historial
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Recurso</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tipo</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Fecha de Uso</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentRequests.map((req, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-gray-900">{req.resource}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">{req.type}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4" />
                        {req.date}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <RequestStatusBadge status={req.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Quick Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
            <h4 className="text-blue-900 font-bold mb-2 flex items-center gap-2 text-sm">
              <AlertCircle className="w-4 h-4" />
              Recuerda
            </h4>
            <p className="text-blue-800/80 text-xs leading-relaxed">
              Las solicitudes deben realizarse con al menos 48 horas de anticipación para garantizar disponibilidad.
            </p>
          </div>
          <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
            <h4 className="text-green-900 font-bold mb-2 flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Atención
            </h4>
            <p className="text-green-800/80 text-xs leading-relaxed">
              Al recibir equipo, verifica su estado y reporta cualquier anomalía inmediatamente.
            </p>
          </div>
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
            <h4 className="text-gray-900 font-bold mb-2 flex items-center gap-2 text-sm">
              <Building2 className="w-4 h-4" />
              Reglamento
            </h4>
            <p className="text-gray-600 text-xs leading-relaxed">
              El uso de los espacios está sujeto a las Normas de Convivencia y Uso de Instalaciones UTEZ.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}