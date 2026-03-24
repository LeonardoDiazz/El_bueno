import React from "react";
import { Bell, Shield, Eye, Globe, Zap, Moon, Sun } from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";
export default function Settings() {
    const settingsGroups = [
        {
            title: "Cuenta y Privacidad",
            items: [
                { icon: Globe, label: "Idioma", value: "Español (México)" },
                { icon: Eye, label: "Visibilidad de perfil", value: "Público" },
                { icon: Shield, label: "Seguridad avanzada", value: "Activado" },
            ]
        },
        {
            title: "Notificaciones",
            items: [
                { icon: Bell, label: "Alertas por correo", value: "Activado" },
                { icon: Zap, label: "Notificaciones push", value: "Desactivado" },
            ]
        },
        {
            title: "Preferencias de Interfaz",
            items: [
                { icon: Sun, label: "Tema visual", value: "Claro" },
                { icon: Moon, label: "Modo oscuro automático", value: "Desactivado" },
            ]
        }
    ];
    return (<DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        <header>
          <h1 className="text-2xl font-bold text-gray-900">Configuración del Sistema</h1>
          <p className="text-gray-500 mt-1">Administra tus preferencias personales y de seguridad.</p>
        </header>

        <div className="space-y-8">
          {settingsGroups.map((group, groupIdx) => (<section key={groupIdx} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <h2 className="font-bold text-gray-900">{group.title}</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {group.items.map((item, itemIdx) => (<div key={itemIdx} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-4 text-gray-700">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-[#00843D]/10 group-hover:text-[#00843D] transition-colors">
                        <item.icon className="w-5 h-5"/>
                      </div>
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500">{item.value}</span>
                      <div className="w-5 h-5 text-gray-300 group-hover:text-[#00843D] transition-colors">
                        <Zap className="w-4 h-4"/>
                      </div>
                    </div>
                  </div>))}
              </div>
            </section>))}
        </div>

        <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
          <button className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors">
            Restablecer Valores
          </button>
          <button className="px-6 py-2.5 bg-[#00843D] text-white rounded-lg font-medium hover:bg-[#006b31] shadow-lg shadow-[#00843D]/20 transition-all">
            Guardar Configuración
          </button>
        </div>
      </div>
    </DashboardLayout>);
}
