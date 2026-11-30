# Mueblería Jota — E-commerce MERN

**Entrega final — Sprints 7 y 8**
Aplicación de comercio electrónico para muebles, construida con React, Express, MongoDB y Node.js.

## Aplicación en producción

| Servicio | URL |
| --- | --- |
| Tienda (Vercel) | <https://e-commerce-muebleria-hermanos-jota-sigma.vercel.app/> |
| API: estado del servidor (Render) | <https://e-commerce-muebleria-hermanos-jota-k4m3.onrender.com/api/health> |
| API: catálogo | <https://e-commerce-muebleria-hermanos-jota-k4m3.onrender.com/api/productos> |

El frontend usa la API de Render mediante `VITE_API_URL`. Los cambios locales se reflejan al desplegar en Vercel la rama configurada; primero deben integrarse y subirse al repositorio.

## Funcionalidades

- Catálogo de muebles con búsqueda, filtros y detalle de producto.
- Operaciones CRUD de productos mediante una API REST.
- Registro e inicio de sesión con contraseñas hasheadas con bcrypt y autenticación JWT.
- Sesión de usuario persistida en el frontend; opciones de navegación que cambian según el estado de autenticación.
- Rutas protegidas para el perfil y los pedidos del usuario.
- Carrito global con React Context y persistencia local.
- Finalización de compra protegida: el backend valida el JWT, calcula el total con los precios de la base de datos y asocia el pedido al usuario. El carrito se vacía al registrar el pedido correctamente.

## Arquitectura

```text
client/
  src/
    components/       Navbar, Footer, ProductCard, ProtectedRoute
    context/          AuthContext, CartContext
    pages/            Home, Catalog, ProductDetail, Cart, Contact,
                      Login, Register, Profile, MyOrders,
                      ProductCreate, ProductEdit
    services/api.js   Cliente HTTP para productos, autenticación y pedidos
    App.jsx           Rutas de React Router
  vercel.json         Fallback para rutas SPA

server/
  src/
    config/db.js                Conexión a MongoDB
    controllers/                Productos, autenticación y pedidos
    middlewares/authMiddleware.js  Validación de JWT
    models/                      Product, User y Order
    routes/                      Rutas REST de productos, usuarios y pedidos
    seeds/                       Datos iniciales de productos
    server.js                    Express, CORS y montaje de rutas
```

## Rutas del frontend

| Ruta | Uso |
| --- | --- |
| `/` | Inicio |
| `/productos` | Catálogo |
| `/productos/:id` | Detalle del producto |
| `/carrito` | Carrito y finalización de compra |
| `/contacto` | Contacto |
| `/login` | Inicio de sesión |
| `/registro` | Registro |
| `/perfil` | Perfil (requiere sesión) |
| `/mis-pedidos` | Pedidos del usuario (requiere sesión) |
| `/admin/crear-producto` | Alta de producto |
| `/admin/editar-producto/:id` | Edición de producto |

## API principal

La API usa el prefijo `/api`.

| Método | Endpoint | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/health` | Público | Estado del servidor |
| `GET` | `/productos` | Público | Catálogo; acepta filtros y búsqueda |
| `GET` | `/productos/:id` | Público | Detalle de un producto |
| `POST` | `/productos` | Público | Crear producto |
| `PUT` | `/productos/:id` | Público | Actualizar producto |
| `DELETE` | `/productos/:id` | Público | Eliminar producto |
| `POST` | `/usuarios/registro` | Público | Registrar usuario |
| `POST` | `/usuarios/login` | Público | Validar credenciales y emitir JWT |
| `POST` | `/pedidos` | JWT | Crear pedido para el usuario autenticado |
| `GET` | `/pedidos/mis-pedidos` | JWT | Listar los pedidos del usuario autenticado |

Las rutas de pedidos reciben `Authorization: Bearer <token>`. Para crear un pedido, enviar `items` con el ID del producto y la cantidad; se puede incluir `direccionEnvio`.

## Ejecución local

Requisitos: Node.js 18 o superior y una instancia de MongoDB.

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/JoanMartinLenti/E-commerce-Muebleria-Hermanos-Jota.git
   cd E-commerce-Muebleria-Hermanos-Jota
   ```

2. Configurar y ejecutar el backend en PowerShell:

   ```powershell
   Copy-Item server\.env.example server\.env
   Set-Location server
   npm install
   npm run dev
   ```

   Editar `server/.env` y reemplazar `MONGO_URI` y `JWT_SECRET` por valores locales válidos.

3. En otra terminal, configurar y ejecutar el frontend:

   ```powershell
   Copy-Item client\.env.example client\.env
   Set-Location client
   npm install
   npm run dev
   ```

   El frontend local usa `http://localhost:5000/api` de forma predeterminada. Abrir <http://localhost:5173>.

## Variables de entorno y despliegue

Los archivos `.env.example` son plantillas: no contienen credenciales válidas. Los archivos `.env` locales están ignorados por Git. No publicar secretos en el repositorio ni en el frontend.

### Vercel (frontend)

- Directorio raíz del proyecto: `client`.
- Comando de build: `npm run build`.
- Directorio de salida: `dist`.
- Variable de Production: `VITE_API_URL=https://e-commerce-muebleria-hermanos-jota-k4m3.onrender.com/api`.
- Volver a desplegar después de cambiar variables de entorno.

### Render (backend)

Configurar estas variables en el servicio, sin subir sus valores al repositorio:

- `MONGO_URI`: URI de conexión a la base de datos MongoDB de producción.
- `JWT_SECRET`: secreto aleatorio y privado para firmar los JWT.
- `JWT_EXPIRES_IN`: duración del token; por ejemplo, `24h`.
- `FRONTEND_URL`: `https://e-commerce-muebleria-hermanos-jota-sigma.vercel.app`.
- `NODE_ENV`: `production`.

Render asigna `PORT` automáticamente. El servidor expone `/api/health` para comprobar su disponibilidad. Asegurarse de que la configuración de red de MongoDB permita la conexión desde el servicio de Render.

### Despliegue manual

- Frontend: desplegar `client` en Vercel usando la configuración indicada arriba.
- Backend: desplegar `server` en Render con `npm install` como comando de instalación y `npm start` como comando de inicio.
- Configurar las variables de entorno en los paneles de cada proveedor. Nunca incluir `MONGO_URI` con credenciales ni `JWT_SECRET` en variables `VITE_*`.
