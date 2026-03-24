import React from "react";
import { BookOpen, Search, Download, FileText, ExternalLink } from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";

export default function Resources() {
  const resources = [
    { title: "Manual de Usuario - Administrador", type: "PDF", size: "2.4 MB", date: "Oct 2025" },
    { title: "Lineamientos de Reservas 2026", type: "DOCX", size: "1.1 MB", date: "Ene 2026" },
    { title: "Reglamento de Laboratorios", type: "PDF", size: "3.2 MB", date: "Mar 2025" },
    { title: "Guía de Gestión de Inventario", type: "PDF", size: "1.8 MB", date: "Feb 2026" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <header>
          <h1 className="text-2xl font-bold text-gray-900">Centro de Recursos</h1>
          <p className="text-gray-500 mt-1">Accede a manuales, guías y documentos institucionales.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map((resource, idx) => (
            <div key={idx} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 bg-[#00843D]/10 rounded-lg flex items-center justify-center text-[#00843D] mb-4 group-hover:bg-[#00843D] group-hover:text-white transition-colors">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{resource.title}</h3>
              <p className="text-xs text-gray-500 mb-4">{resource.type} • {resource.size} • Actualizado {resource.date}</p>
              <button className="flex items-center gap-2 text-sm font-medium text-[#00843D] hover:underline">
                <Download className="w-4 h-4" />
                Descargar recurso
              </button>
            </div>
          ))}
        </div>

        <section className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-2">¿Necesitas ayuda adicional?</h2>
              <p className="text-gray-500 max-w-xl">
                Si no encuentras el documento que buscas, puedes contactar al departamento de recursos materiales o revisar el portal institucional.
              </p>
            </div>
            <button className="px-6 py-3 bg-[#00843D] text-white rounded-lg font-medium hover:bg-[#006b31] transition-colors whitespace-nowrap">
              Ir al Portal UTEZ
            </button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
