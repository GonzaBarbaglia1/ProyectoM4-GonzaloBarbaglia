
# Gestor Estratégico de Tareas

**Proyecto Integrador — Módulo 4 | Henry**

## Descripción

Aplicación web para la organización, administración y seguimiento de tareas personales.

Desarrollada como una Single Page Application (SPA) con React y TypeScript, integra servicios de autenticación, persistencia de datos y envío de correos electrónicos mediante una arquitectura modular y serverless.

## Enlaces

- [Aplicación desplegada](https://gestor-estrategico-tareas-beryl.vercel.app/)
- [Repositorio de GitHub](https://github.com/GonzaBarbaglia1/ProyectoM4-GonzaloBarbaglia)

## Funcionalidades

- Registro e inicio de sesión mediante correo electrónico y contraseña.
- Autenticación mediante Google.
- Cierre de sesión, persistencia de sesión y protección de rutas privadas.
- Envío automático del correo de verificación y actualización de su estado.
- Creación, edición y eliminación de tareas con título obligatorio y descripción opcional.
- Cambio de estado entre pendiente y completada.
- Filtros por estado: todas, realizadas y pendientes.
- Contadores dinámicos y actualización de datos en tiempo real.
- Persistencia de tareas y aislamiento de información entre usuarios.
- Envío de resúmenes de tareas mediante Amazon SES.
- Control de frecuencia de envíos.
- Manejo de errores y estados de carga.
- Diseño responsive con enfoque Mobile First.

## Tecnologías

| Área | Tecnologías |
|---|---|
| Frontend | React, TypeScript, Vite, CSS |
| Navegación | React Router DOM |
| Autenticación | Firebase Authentication |
| Base de datos | Cloud Firestore |
| Backend | Vercel Functions, Firebase Admin SDK |
| Correo electrónico | Amazon SES |
| Testing | Vitest, React Testing Library |
| Análisis estático | Oxlint |
| Control de versiones | Git, GitHub |
| Despliegue | Vercel |

## Arquitectura

El proyecto utiliza una estructura modular basada en la separación de responsabilidades.

| Directorio | Responsabilidad |
|---|---|
| `src/components` | Componentes reutilizables |
| `src/pages` | Pantallas de la aplicación |
| `src/hooks` | Lógica de autenticación y tareas |
| `src/routes` | Protección de rutas |
| `src/services` | Comunicación con servicios externos |
| `src/types` | Interfaces y tipos de TypeScript |
| `api` | Endpoint serverless |
| `server` | Firebase Admin, Amazon SES y control de envíos |
| `tests` | Pruebas automatizadas |
| `public` | Recursos públicos |

### Flujo de funcionamiento

1. Firebase Authentication administra la identidad y sesión del usuario.
2. Las rutas protegidas permiten el acceso al dashboard.
3. Firestore almacena las tareas asociadas al UID de su propietario.
4. La suscripción mediante `onSnapshot` mantiene sincronizada la interfaz.
5. Al solicitar un resumen, el frontend envía el token de autenticación al backend.
6. El backend valida la identidad, el correo electrónico y los límites de envío.
7. Se consultan las tareas del usuario y se genera el correo mediante Amazon SES.

## Instalación y ejecución local

### Requisitos

- Node.js 24.x y npm.
- Git.
- Proyecto de Firebase configurado.
- Cuenta de AWS con Amazon SES configurado.
- Cuenta de Vercel para la ejecución serverless.

### Instalación

```bash
git clone https://github.com/GonzaBarbaglia1/ProyectoM4-GonzaloBarbaglia.git
cd ProyectoM4-GonzaloBarbaglia
npm ci
```

Crear un archivo `.env` en la raíz del proyecto utilizando `.env.example` como referencia.

En Firebase, habilitar los proveedores de correo electrónico y contraseña y Google, configurar los dominios autorizados y publicar las reglas de `firestore.rules`.

### Ejecución del frontend

```bash
npm run dev
```

URL predeterminada: http://localhost:5173

### Ejecución con backend serverless

```bash
npx vercel dev
```

URL predeterminada: http://localhost:3000

Si se solicita, iniciar sesión en Vercel y vincular el proyecto.

Este entorno permite ejecutar la aplicación completa, incluyendo el envío de correos electrónicos.

## Variables de entorno

### Firebase — Frontend

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Firebase Admin — Backend

```env
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

### Amazon SES — Backend

```env
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
SES_FROM_EMAIL=
```

Las variables con prefijo `VITE_` corresponden a la configuración pública del frontend.

Las credenciales de Firebase Admin y AWS permanecen exclusivamente en el servidor. Los archivos con credenciales reales están excluidos del control de versiones mediante `.gitignore`.

## Seguridad

- Protección de rutas mediante autenticación.
- Validación de tokens mediante Firebase Admin SDK.
- Reglas de Firestore basadas en autenticación, propiedad y validación de datos.
- Aislamiento de tareas mediante el UID del usuario.
- Verificación del correo electrónico para solicitar resúmenes.
- Obtención del destinatario desde el token autenticado.
- Consulta de tareas directamente desde el backend.
- Protección de credenciales mediante variables de entorno.
- Restricción del endpoint de correo al método POST.
- Control de frecuencia mediante transacciones de Firestore.

El sistema permite un intento de envío por usuario cada 60 segundos y un máximo global de 50 intentos diarios, contabilizados según la fecha UTC.

Las reglas de seguridad se encuentran en `firestore.rules` y deben publicarse en Firebase para ser efectivas.

## Pruebas automatizadas

El proyecto utiliza Vitest y React Testing Library para verificar componentes, servicios y lógica del backend.

| Archivo | Pruebas |
|---|---:|
| `TodoForm.test.tsx` | 6 |
| `TodoItem.test.tsx` | 5 |
| `emailService.test.ts` | 3 |
| `send-summary.test.ts` | 4 |
| `rateLimit.test.ts` | 3 |
| **Total** | **21** |

Las pruebas contemplan validación de formularios, descripción opcional, operaciones sobre tareas, conservación de datos ante errores, autenticación de solicitudes, manejo de respuestas del servidor y límites de envío.

### Comandos de verificación

```bash
npm run test
npm run test:watch
npm run lint
npx tsc -p tsconfig.server.json
npm run build
```

Las pruebas automatizadas se complementan con verificaciones manuales de autenticación, persistencia, aislamiento entre usuarios, operaciones CRUD y recepción de correos.

## Despliegue

La aplicación está alojada en Vercel y vinculada a GitHub. Los cambios publicados en la rama `main` generan automáticamente un nuevo despliegue.

Las variables de entorno se configuran desde Vercel.

El archivo `vercel.json` define las redirecciones internas de las rutas `/login` y `/register`, permitiendo su acceso directo sin interferir con los recursos del frontend ni con el backend.

### Endpoint

```text
POST /api/send-summary
```

Requiere un token de Firebase válido y un usuario con correo electrónico verificado.

## Limitaciones y consideraciones técnicas

### Amazon SES

El servicio opera en modo Sandbox, por lo que los envíos están limitados a destinatarios previamente verificados en AWS.

La verificación del correo mediante Firebase, incluyendo la autenticación con Google, no reemplaza este requisito.

Para eliminar dicha restricción es necesario solicitar acceso a producción en Amazon SES.

### Compatibilidad de dependencias

Se utiliza un `override` en `package.json` para establecer `jose` en la versión 4.15.9 como dependencia de `jwks-rsa`, debido a una incompatibilidad entre módulos ESM y CommonJS relacionada con Firebase Admin.

Esta solución es temporal y deberá revisarse ante futuras actualizaciones.

### Auditoría de seguridad

La auditoría realizada mediante:

```bash
npm audit --omit=dev
```

No detectó vulnerabilidades en las dependencias de producción analizadas.

La auditoría completa informó 36 vulnerabilidades en dependencias de desarrollo, principalmente relacionadas con las herramientas de Vercel.

Se evitaron actualizaciones forzadas por el riesgo de introducir incompatibilidades. Estas vulnerabilidades permanecen pendientes de revisión y el resultado de producción no garantiza la ausencia de riesgos.

### Rendimiento

Vite genera una advertencia por el tamaño del paquete JavaScript. Queda pendiente evaluar técnicas de división de código para optimizar los tiempos de carga.

## Uso de inteligencia artificial

Se utilizaron ChatGPT y Google Antigravity como herramientas de asistencia técnica y aprendizaje durante el desarrollo.

Su participación incluyó planificación, comprensión de React y TypeScript, arquitectura, integración de servicios, diagnóstico de errores, diseño de pruebas, seguridad y documentación.

Las propuestas fueron evaluadas mediante implementación incremental, pruebas, análisis de logs y auditorías de dependencias.

La integración de Firebase Admin con Vercel presentó dificultades de compatibilidad y configuración de credenciales. La resolución de estos problemas permitió comprender la importancia de validar las recomendaciones generadas por IA antes de incorporarlas al proyecto.

El desarrollador participó activamente en la implementación, comprensión y validación de las soluciones adoptadas.

## Mejoras futuras

- Incorporar prioridades y fechas de vencimiento.
- Implementar recuperación de contraseña.
- Optimizar el tamaño de los recursos del frontend.
- Ampliar la cobertura de pruebas automatizadas.
- Incorporar pruebas de integración con Firebase Emulator Suite.
- Revisar vulnerabilidades y compatibilidad de dependencias.
- Solicitar acceso a producción en Amazon SES.

## Autor

**Gonzalo Barbaglia**

Estudiante de Desarrollo Full Stack — Henry.

[GitHub](https://github.com/GonzaBarbaglia1)

Diciembre de 2026.
