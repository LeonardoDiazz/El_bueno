import React from "react";
import { DashboardLayout } from "../components/DashboardLayout";
import ApplicantDashboard from "./ApplicantDashboard";
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Clock,
  ChevronRight,
  Plus,
  Settings
} from "lucide-react";
import { motion } from "framer-motion";

// --- Admin Components ---
interface StatCardProps {
  label: string;
  value: string;
  change: string;
  icon: React.ElementType;
  trend: "up" | "down";
}

const StatCard = ({ label, value, change, icon: Icon, trend }: StatCardProps) => (
  <motion.div 
    whileHover={{ y: -4 }}
    className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm transition-all"
  >
    <div className="flex items-start justify-between mb-4">
      <div className="w-12 h-12 bg-[#00843D]/10 rounded-lg flex items-center justify-center">
        <Icon className="w-6 h-6 text-[#00843D]" />
      </div>
      <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
        trend === "up" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
      }`}>
        <TrendingUp className={`w-3 h-3 ${trend === "down" ? "rotate-180" : ""}`} />
        {change}
      </div>
    </div>
    <p className="text-gray-500 text-sm mb-1">{label}</p>
    <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
  </motion.div>
);

const AdminDashboard = ({ user }: { user: any }) => (
  <div className="max-w-7xl mx-auto space-y-8">
    {/* Welcome Section */}
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bienvenida de nuevo, {user.name.split(' ')[0]}</h1>
        <p className="text-gray-500 mt-1">Aquí tienes el resumen de hoy para el sistema de recursos.</p>
      </div>
      <button className="inline-flex items-center gap-2 bg-[#00843D] text-white px-4 py-2.5 rounded-lg font-medium hover:bg-[#006a31] transition-all shadow-lg shadow-[#00843D]/20">
        <Plus className="w-5 h-5" />
        Nuevo Recurso
      </button>
    </div>

    {/* Stats Grid */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard 
        label="Total Recursos" 
        value="1,284" 
        change="+12.5%" 
        icon={BookOpen} 
        trend="up" 
      />
      <StatCard 
        label="Usuarios Activos" 
        value="3,452" 
        change="+3.2%" 
        icon={Users} 
        trend="up" 
      />
      <StatCard 
        label="Solicitudes Pendientes" 
        value="48" 
        change="-8%" 
        icon={Clock} 
        trend="down" 
      />
      <StatCard 
        label="Eficiencia" 
        value="94%" 
        change="+2.4%" 
        icon={TrendingUp} 
        trend="up" 
      />
    </div>

    {/* Content Sections */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Recent Activity */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Actividad Reciente</h2>
          <button className="text-[#00843D] text-sm font-medium hover:underline">Ver todo</button>
        </div>
        <div className="divide-y divide-gray-50">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  Nuevo recurso registrado: Laptop Dell Inspiron 5500
                </p>
                <p className="text-xs text-gray-500 mt-0.5">Hace 2 horas • por Juan Pérez</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300" />
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions / Info */}
      <div className="space-y-6">
        <div className="bg-[#1e293b] text-white p-6 rounded-xl relative overflow-hidden group">
          <div className="relative z-10">
            <h3 className="font-bold text-lg mb-2">Mantenimiento de Sistema</h3>
            <p className="text-white/70 text-sm mb-4">El sistema entrará en mantenimiento el próximo domingo a las 02:00 AM.</p>
            <button className="bg-white text-gray-900 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-100 transition-colors">
              Leer Más
            </button>
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <Settings className="w-24 h-24" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">Estatus de Servidor</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Base de Datos</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Operativo</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">API de Recursos</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Operativo</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Auth Service</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Operativo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : { name: "Shanny Ramos", role: "Administrador" };

  if (user.role === "Administrador") {
    return (
      <DashboardLayout>
        <AdminDashboard user={user} />
      </DashboardLayout>
    );
  }

  return <ApplicantDashboard />;
}

