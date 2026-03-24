import React from "react";
import { 
  Headphones, 
  Mail, 
  MessageCircle, 
  HelpCircle, 
  Search,
  ExternalLink,
  Phone,
  ArrowRight
} from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";

export default function Support() {
  const faqs = [
    { q: "¿Cómo solicito un nuevo espacio?", a: "Accede al módulo de Reservas y selecciona el botón de 'Nueva Solicitud'." },
    { q: "¿A quién contacto por fallas en el sistema?", a: "Escribe a soporte@utez.edu.mx con capturas de pantalla del error." },
    { q: "¿Cómo actualizo mi departamento?", a: "Debes solicitarlo a través del jefe de tu área." },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-12 pb-12">
        <header className="text-center space-y-4 pt-8">
          <div className="w-20 h-20 bg-[#00843D]/10 rounded-3xl flex items-center justify-center mx-auto text-[#00843D] mb-6 shadow-sm border border-[#00843D]/20">
            <Headphones className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">Centro de Soporte Técnico</h1>
          <p className="text-gray-500 max-w-2xl mx-auto text-lg">Estamos aquí para ayudarte. Encuentra soluciones rápidas o contacta con nuestro equipo.</p>
        </header>

        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="¿En qué podemos ayudarte hoy?" 
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-[#00843D]/10 focus:border-[#00843D] outline-none text-lg transition-all"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              icon: Mail, 
              title: "Envíanos un correo", 
              desc: "Escríbenos directamente a nuestro buzón institucional.",
              contact: "soporte@utez.edu.mx"
            },
            { 
              icon: Phone, 
              title: "Llamada directa", 
              desc: "Disponible de Lunes a Viernes de 8:00 AM a 6:00 PM.",
              contact: "+52 777 123 4567"
            },
            { 
              icon: MessageCircle, 
              title: "Chat Institucional", 
              desc: "Servicio de mensajería para respuestas rápidas.",
              contact: "Ir al Chat"
            }
          ].map((card, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all group cursor-pointer">
              <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center text-gray-600 mb-6 group-hover:bg-[#00843D] group-hover:text-white transition-all">
                <card.icon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{card.title}</h3>
              <p className="text-gray-500 mb-6 leading-relaxed">{card.desc}</p>
              <div className="pt-6 border-t border-gray-100 flex items-center justify-between group-hover:text-[#00843D] transition-colors">
                <span className="font-semibold">{card.contact}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>

        <section className="bg-white p-10 rounded-3xl border border-gray-200 shadow-sm max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-3">
            <HelpCircle className="w-7 h-7 text-[#00843D]" />
            Preguntas Frecuentes
          </h2>
          <div className="space-y-8 divide-y divide-gray-100">
            {faqs.map((faq, idx) => (
              <div key={idx} className={`${idx > 0 ? "pt-8" : ""} group`}>
                <h3 className="font-bold text-gray-900 mb-3 text-lg flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#00843D]" />
                  {faq.q}
                </h3>
                <p className="text-gray-600 leading-relaxed pl-5">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="text-center pt-8 border-t border-gray-200">
          <p className="text-gray-400 text-sm">© 2026 UTEZ - Dirección de Tecnologías de la Información</p>
        </footer>
      </div>
    </DashboardLayout>
  );
}
