import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  LogOut,
  User,
  Menu,
  X,
  ChevronDown,
  Building2,
  Package,
  CalendarDays,
  History,
  Plus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router";
import { ImageWithFallback } from "./figma/ImageWithFallback";

// --- Components ---

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  to: string;
  active?: boolean;
  onClick?: () => void;
}

const SidebarItem = ({
  icon: Icon,
  label,
  to,
  active,
  onClick,
}: SidebarItemProps) => (
  <Link
    to={to}
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
      active
        ? "bg-white/10 text-white font-medium"
        : "text-white/70 hover:bg-white/5 hover:text-white"
    }`}
  >
    <Icon
      className={`w-5 h-5 ${
        active ? "text-white" : "text-white/60 group-hover:text-white"
      }`}
    />
    <span>{label}</span>
  </Link>
);

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const LogoutModal = ({
  isOpen,
  onClose,
  onConfirm,
}: LogoutModalProps) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden"
        >
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <LogOut className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              ¿Estás seguro?
            </h3>
            <p className="text-gray-500">
              ¿Estás seguro de que deseas cerrar sesión?
            </p>
          </div>
          <div className="flex border-t border-gray-100 p-4 gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
            >
              Confirmar Salida
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const storedUser = localStorage.getItem("user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : {
        name: "Shanny Ramos",
        role: "Administrador",
        initials: "SR",
      };

  const handleLogout = () => {
    setIsLogoutModalOpen(false);
    localStorage.removeItem("user");
    navigate("/");
  };

  const adminMenuItems = [
    { icon: Users, label: "Usuarios", to: "/users" },
    { icon: Building2, label: "Espacios", to: "/infrastructure" },
    { icon: Package, label: "Inventario", to: "/inventory" },
    { icon: CalendarDays, label: "Reservas", to: "/reservations" },
    { icon: History, label: "Auditoría", to: "/audit" },
  ];

  const applicantMenuItems = [
    { icon: LayoutDashboard, label: "Inicio", to: "/dashboard" },
    { icon: Plus, label: "Nueva Solicitud", to: "/new-request" },
    { icon: History, label: "Mi Historial", to: "/request-history" },
    { icon: User, label: "Mi Perfil", to: "/profile" },
  ];

  const menuItems =
    user.role === "Administrador" ? adminMenuItems : applicantMenuItems;

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "Administrador":
        return "Admin";
      case "Personal":
        return "Personal";
      case "Estudiante":
        return "Estudiante";
      default:
        return role;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      {/* SIDEBAR DESLIZABLE PARA TODOS LOS TAMAÑOS */}
      <AnimatePresence>
        {isSidebarOpen && (
          <div className="fixed inset-0 z-50">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsSidebarOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute top-0 left-0 bottom-0 w-72 bg-[#00843D] text-white shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-white/10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1657242700848-68ea132c9966?q=80&w=100"
                        alt="Logo"
                        className="w-7 h-7 object-contain"
                      />
                    </div>
                    <span className="font-bold text-lg leading-tight">
                      DIGITAL CORE
                    </span>
                  </div>

                  <button
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-[#00843D] font-black text-lg uppercase shadow-lg">
                      {user.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {user.name}
                      </p>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/20 rounded-full mt-1.5">
                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-xs font-bold text-white/90">
                          {getRoleBadge(user.role)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {menuItems.map((item) => (
                  <SidebarItem
                    key={item.to}
                    {...item}
                    active={location.pathname === item.to}
                    onClick={() => setIsSidebarOpen(false)}
                  />
                ))}
              </nav>

              <div className="p-4 border-t border-white/10">
                <button
                  onClick={() => {
                    setIsSidebarOpen(false);
                    setIsLogoutModalOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-white/80 hover:bg-red-500/20 hover:text-white transition-all duration-200 group border border-white/10"
                >
                  <LogOut className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                  <span className="font-bold">Cerrar Sesión</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* HEADER */}
        <header className="h-16 bg-white border-b border-gray-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3 md:gap-4">
            {/* BOTÓN HAMBURGUESA SIEMPRE VISIBLE */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-[#00843D]/10 rounded-lg text-[#00843D] transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#00843D] rounded-lg flex items-center justify-center">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1657242700848-68ea132c9966?q=80&w=100"
                  alt="Logo"
                  className="w-5 h-5 object-contain brightness-0 invert"
                />
              </div>
              <span className="font-bold text-base text-gray-900">
                DIGITAL CORE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 pl-1 pr-2 py-1 hover:bg-gray-50 rounded-full transition-colors cursor-pointer group"
              >
                <div className="w-9 h-9 bg-[#00843D]/10 rounded-full flex items-center justify-center text-[#00843D] font-bold border border-[#00843D]/20 uppercase">
                  {user.initials}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-gray-900 leading-none">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{user.role}</p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setIsProfileOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-20"
                    >
                      <div className="px-4 py-3 border-b border-gray-50 sm:hidden">
                        <p className="text-sm font-semibold text-gray-900 uppercase">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-500 uppercase">
                          {user.role}
                        </p>
                      </div>

                      <button
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate("/profile");
                        }}
                      >
                        <User className="w-4 h-4 text-gray-400" />
                        Mi Perfil
                      </button>

                      <button
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-50 mt-1 pt-3"
                        onClick={() => {
                          setIsProfileOpen(false);
                          setIsLogoutModalOpen(true);
                        }}
                      >
                        <LogOut className="w-4 h-4" />
                        Cerrar Sesión
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* MAIN */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">{children}</main>
      </div>

      {/* MODAL LOGOUT */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
}