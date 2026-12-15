# Gestor Estratégico de Tareas

**Proyecto Integrador — Módulo 4 | Henry**

## Descripción del proyecto

Gestor Estratégico de Tareas es una aplicación web que permite a los usuarios organizar, administrar y realizar un seguimiento de sus tareas personales.

El proyecto fue desarrollado como una Single Page Application (SPA), utilizando React y TypeScript, e integrando servicios externos para la autenticación, persistencia de datos y envío de correos electrónicos.

El objetivo principal es ofrecer una experiencia sencilla, segura y accesible desde diferentes dispositivos.

## Aplicación desplegada

- Producción: https://gestor-estrategico-tareas-beryl.vercel.app/
- Repositorio: https://github.com/GonzaBarbaglia1/ProyectoM4-GonzaloBarbaglia

## Funcionalidades principales

- Registro de usuarios mediante correo electrónico y contraseña.
- Inicio y cierre de sesión.
- Persistencia de la sesión.
- Protección de rutas privadas.
- Verificación del correo electrónico.
- Creación, edición y eliminación de tareas.
- Marcado de tareas como completadas o pendientes.
- Contadores dinámicos de tareas.
- Actualización de datos en tiempo real.
- Persistencia de tareas en Cloud Firestore.
- Aislamiento de información entre usuarios.
- Envío de resúmenes de tareas mediante Amazon SES.
- Manejo de estados de carga y errores.
- Control de frecuencia de envíos de correo.
- Diseño responsive con enfoque Mobile First.

## Tecnologías utilizadas

| Tecnología | Finalidad |
|---|---|
| React | Desarrollo de interfaces |
| TypeScript | Tipado estático |
| Vite | Entorno de desarrollo y compilación |
| React Router DOM | Navegación y protección de rutas |
| CSS | Diseño responsive |
| Firebase Authentication | Autenticación de usuarios |
| Cloud Firestore | Base de datos |
| Firebase Admin SDK | Validación de usuarios y acceso desde el backend |
| Amazon SES | Envío de correos electrónicos |
| Vercel Functions | Backend serverless |
| Vitest | Pruebas automatizadas |
| React Testing Library | Pruebas de componentes |
| Oxlint | Análisis estático del código |
| Git y GitHub | Control de versiones |
| Vercel | Despliegue de la aplicación |

## Arquitectura del proyecto

La aplicación se encuentra organizada mediante una separación de responsabilidades entre la interfaz de usuario, la lógica de negocio, los servicios externos y el backend.

| Directorio | Responsabilidad |
|---|---|
| src/components | Componentes reutilizables de la interfaz |
| src/pages | Pantallas de registro, inicio de sesión y dashboard |
| src/hooks | Hooks personalizados de autenticación y tareas |
| src/routes | Protección de rutas |
| src/services | Comunicación con Firebase y el backend |
| src/types | Interfaces y tipos de TypeScript |
| api | Endpoint serverless para el envío de correos |
| server | Configuración de Firebase Admin, Amazon SES y control de envíos |
| tests | Pruebas automatizadas |
| public | Recursos públicos |

Esta estructura facilita el mantenimiento del código y permite incorporar nuevas funcionalidades de manera organizada.

## Flujo de funcionamiento

1. El usuario se registra o inicia sesión mediante Firebase Authentication.
2. La aplicación verifica el estado de autenticación y habilita el acceso al dashboard.
3. Las tareas se almacenan en Firestore asociadas al identificador único del usuario.
4. Mediante onSnapshot, la interfaz se actualiza automáticamente cuando se producen cambios en la base de datos.
5. Al solicitar un resumen por correo, el frontend envía el token de autenticación al backend.
6. El backend valida el token mediante Firebase Admin.
7. Se consultan exclusivamente las tareas correspondientes al usuario autenticado.
8. Se verifica el límite de envíos permitido.
9. Amazon SES procesa el envío del resumen al correo electrónico del usuario.

## Instalación y ejecución local

### Requisitos previos

- Node.js 24.x.
- npm.
- Git.
- Una cuenta de Firebase.
- Una cuenta de AWS con Amazon SES configurado.
- Una cuenta de Vercel para utilizar el entorno serverless.

### Clonar el repositorio

```bash
git clone https://github.com/GonzaBarbaglia1/ProyectoM4-GonzaloBarbaglia.git
cd ProyectoM4-GonzaloBarbaglia
```

### Instalar las dependencias

```bash
npm ci
```

### Configurar las variables de entorno

Crear un archivo `.env` en la raíz del proyecto utilizando `.env.example` como referencia.

Completar las variables con las credenciales correspondientes a los servicios utilizados.

### Ejecutar el frontend

```bash
npm run dev
```

La aplicación estará disponible, por defecto, en:

http://localhost:5173

### Ejecutar la aplicación con el backend serverless

```bash
npx vercel dev
```

En caso de ser solicitado, iniciar sesión en Vercel y vincular el proyecto.

La aplicación estará disponible, por defecto, en:

http://localhost:3000

Este entorno permite probar la integración completa, incluyendo el envío de correos electrónicos.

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

Las variables con prefijo VITE_ corresponden a la configuración pública del frontend.

Las credenciales de Firebase Admin y AWS deben permanecer exclusivamente en el entorno del servidor.

Los archivos que contienen credenciales reales se encuentran excluidos del control de versiones mediante `.gitignore`.

El archivo `.env.example` se incluye únicamente como referencia y no contiene credenciales reales.

## Seguridad

Durante el desarrollo se implementaron diferentes medidas de seguridad:

- Protección de rutas mediante autenticación.
- Validación de tokens de Firebase en el backend.
- Reglas de seguridad de Firestore.
- Asociación de cada tarea al identificador de su propietario.
- Restricción de acceso a información perteneciente a otros usuarios.
- Verificación del correo electrónico antes de solicitar un resumen.
- Obtención del destinatario desde el token autenticado.
- Consulta de tareas directamente desde el backend.
- Protección de credenciales mediante variables de entorno.
- Restricción del endpoint de correo al método POST.
- Control de frecuencia de envíos mediante transacciones de Firestore.

El sistema permite un intento de envío por usuario cada 60 segundos y establece un límite global de 50 intentos diarios, contabilizados según la fecha UTC.

Estas restricciones buscan reducir el uso abusivo del servicio de correo electrónico.

Las reglas de seguridad de la base de datos se encuentran documentadas en el archivo `firestore.rules` y deben publicarse en Firebase para que sean efectivas.

## Pruebas automatizadas

El proyecto utiliza Vitest y React Testing Library para verificar el comportamiento de diferentes componentes y servicios.

| Archivo | Pruebas |
|---|---:|
| TodoForm.test.tsx | 4 |
| TodoItem.test.tsx | 3 |
| emailService.test.ts | 3 |
| send-summary.test.ts | 4 |
| rateLimit.test.ts | 3 |
| **Total** | **17** |

Las pruebas incluyen:

- Validación de formularios.
- Creación, edición y eliminación de tareas.
- Cambio de estado de tareas.
- Conservación de datos ante errores.
- Envío de tokens de autenticación.
- Manejo de respuestas inesperadas del servidor.
- Validación de solicitudes al backend.
- Simulación de errores de Amazon SES.
- Control de frecuencia y límite diario de envíos.

Para ejecutar las pruebas:

```bash
npm run test
```

Para ejecutar las pruebas en modo observación:

```bash
npm run test:watch
```

Para verificar la calidad del código:

```bash
npm run lint
```

Para comprobar el tipado del backend:

```bash
npx tsc -p tsconfig.server.json
```

Para generar la compilación de producción:

```bash
npm run build
```

Al cierre del desarrollo se obtuvieron 17 pruebas automatizadas aprobadas.

También se realizaron pruebas manuales en producción para verificar la autenticación, persistencia de datos, aislamiento entre usuarios, funcionamiento del CRUD, recepción de correos electrónicos y control de frecuencia de envíos.

## Despliegue

La aplicación se encuentra desplegada en Vercel y vinculada a su repositorio de GitHub.

Los cambios publicados en la rama main generan automáticamente un nuevo despliegue.

Las variables de entorno necesarias fueron configuradas en el entorno de producción de Vercel.

Se incorporó un archivo `vercel.json` para permitir la navegación directa a las rutas de la SPA sin interferir con el endpoint del backend.

El endpoint encargado del envío de correos electrónicos es:

```text
POST /api/send-summary
```

Este endpoint requiere un token de autenticación válido y un usuario con correo electrónico verificado.

## Limitaciones y consideraciones técnicas

### Amazon SES Sandbox

El servicio de Amazon SES se encuentra configurado en modo Sandbox.

Por este motivo, el envío de correos electrónicos está limitado a destinatarios previamente verificados en AWS.

La verificación del correo mediante Firebase Authentication no reemplaza la verificación requerida por Amazon SES.

Para habilitar el envío a destinatarios no verificados sería necesario solicitar acceso a producción en AWS.

### Compatibilidad de dependencias

Durante el despliegue se detectó una incompatibilidad entre módulos ESM y CommonJS relacionada con Firebase Admin, jwks-rsa y jose.

Para resolverla se incorporó un override en package.json que permite utilizar jose 4.15.9 como dependencia de jwks-rsa.

Esta solución fue validada mediante pruebas locales y mediante el funcionamiento efectivo de la aplicación en producción.

Se considera una solución temporal, que deberá revisarse cuando las bibliotecas involucradas ofrezcan una alternativa compatible.

### Auditoría de seguridad

Al realizar la auditoría de dependencias mediante:

```bash
npm audit --omit=dev
```

No se detectaron vulnerabilidades en el conjunto de dependencias de producción analizado.

Sin embargo, la auditoría completa informó 36 vulnerabilidades relacionadas con dependencias de desarrollo, principalmente asociadas a las herramientas de Vercel.

Se decidió no aplicar actualizaciones forzadas antes de la entrega debido al riesgo de introducir incompatibilidades.

Estas vulnerabilidades permanecen pendientes de revisión y pueden afectar el entorno de desarrollo o compilación. El resultado de la auditoría de producción no garantiza la ausencia de riesgos de seguridad.

### Rendimiento

La compilación de Vite genera una advertencia relacionada con el tamaño del paquete JavaScript.

La aplicación compila y funciona correctamente, aunque queda pendiente evaluar técnicas de división de código para optimizar los tiempos de carga.

## Uso de inteligencia artificial

Durante el desarrollo del proyecto se utilizaron herramientas de inteligencia artificial como apoyo al aprendizaje y a la resolución de problemas técnicos.

Las herramientas utilizadas fueron ChatGPT y Google Antigravity.

La asistencia se empleó principalmente para:

- Planificar las etapas de desarrollo.
- Comprender conceptos de React y TypeScript.
- Organizar la arquitectura del proyecto.
- Analizar alternativas de implementación.
- Comprender la integración con Firebase y Amazon SES.
- Interpretar errores de compilación y despliegue.
- Diseñar pruebas automatizadas.
- Revisar medidas de seguridad.
- Elaborar documentación técnica.

Se trabajó mediante una metodología incremental, incorporando funcionalidades, realizando pruebas y registrando los avances mediante commits descriptivos.

Uno de los principales desafíos fue la integración del backend con Vercel, donde se presentaron problemas relacionados con la compatibilidad de dependencias y el formato de las credenciales de Firebase Admin.

Las soluciones sugeridas por la inteligencia artificial fueron evaluadas mediante pruebas, análisis de logs y auditorías de dependencias antes de confirmar su funcionamiento.

No todas las alternativas propuestas inicialmente resultaron exitosas. Esto permitió comprender la importancia de verificar las recomendaciones, evitar modificaciones innecesarias y tomar decisiones fundamentadas en los resultados obtenidos.

La inteligencia artificial fue utilizada como una herramienta de asistencia y aprendizaje, manteniendo la participación activa del desarrollador en la implementación, comprensión y validación del proyecto.

## Posibles mejoras futuras

- Incorporar filtros por estado de las tareas.
- Agregar prioridades y fechas de vencimiento.
- Implementar recuperación de contraseña.
- Mejorar la optimización de recursos.
- Ampliar la cobertura de pruebas automatizadas.
- Incorporar pruebas de integración con Firebase Emulator Suite.
- Resolver las vulnerabilidades pendientes de desarrollo.
- Revisar la necesidad del override de dependencias.
- Solicitar acceso a producción en Amazon SES.

## Autor

**Gonzalo Barbaglia**

Estudiante de Desarrollo Full Stack — Henry.

GitHub: https://github.com/GonzaBarbaglia1

Proyecto Integrador — Módulo 4

Diciembre de 2026.