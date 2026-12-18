# El_bueno

Aplicación web hecha con **React, TypeScript, Vite y Tailwind CSS** para gestionar solicitudes, reservas y recursos (espacios y equipos), con un panel de administración y un portal para solicitantes.

## 🧩 Módulos

- **Acceso:** inicio de sesión, recuperación de contraseña y registro de usuarios.
- **Panel y cuenta:** dashboard, perfil y configuración.
- **Administración:** gestión de usuarios, espacios, equipos y reservas, e historial de auditoría.
- **Portal del solicitante:** nueva solicitud, historial de solicitudes y consulta de recursos.
- **Soporte.**

## 🚀 Tecnologías

| Área | Herramientas |
| --- | --- |
| Frontend | React 18, TypeScript, React Router |
| Estilos | Tailwind CSS 4, tw-animate-css |
| Interfaz | framer-motion, lucide-react, sonner |
| Datos | supabase-js |
| Build | Vite 5 |

## 📂 Estructura

```
app/
├── components/   componentes reutilizables
├── context/      contexto global
├── lib/          utilidades
├── pages/        pantallas de la aplicación
├── services/     cliente de API (api.ts)
├── types/        tipos de TypeScript
├── App.tsx
├── main.tsx
└── routes.tsx    definición de rutas
```

## ⚙️ Cómo ejecutarlo

Requiere Node.js 18 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo
npm run build     # compilación para producción
npm run preview   # vista previa de la compilación
```

## 👨‍💻 Autor

Leonardo Díaz Espinosa — [@LeonardoDiazz](https://github.com/LeonardoDiazz)
