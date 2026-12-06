# KÉFIRÚ

Pequeñas gomitas, una idea viva. Gomitas funcionales de kéfir de agua y pulpa de fruta real.
Proyecto de la Escuela de Microbiología, Universidad de Antioquia.

## API del backend

La API Express está en `server/`. Para iniciarla:

```sh
cd server
npm install
npm run dev
```

Por defecto, el servidor inicia una instancia de MongoDB en memoria y crea el
catálogo inicial de Mango, Uva, Fresa y la cuenta de administración. Para usar
datos persistentes, copia `.env.example` a `.env` y configura `MONGO_URI` con la
cadena de conexión de MongoDB. Antes de desplegar a producción, configura un
`JWT_SECRET` privado y aleatorio.

La cuenta de administración inicial es `admin@kefiru.com` / `Admin123*`;
cámbiala mediante `ADMIN_EMAIL` y `ADMIN_PASSWORD` en el entorno de despliegue.

La API escucha en el puerto `5000` por defecto. Rutas disponibles:
`/api/health`, `/api/auth`, `/api/products` y `/api/orders`.

## Frontend

La aplicación React está en `client/`. Para ejecutarla en desarrollo:

```sh
cd client
npm install
npm run dev
```

Incluye la página informativa, catálogo, carrito persistente en `localStorage`,
registro e inicio de sesión, y un checkout con pasarela de pago simulada.
El panel `/admin` está protegido por rol y permite administrar el catálogo.
Durante desarrollo, Vite reenvía las solicitudes `/api` al servidor local en el
puerto `5000`.

EOF
