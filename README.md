# QR Seguridad

Plataforma de identificación de emergencia para trabajadores de alto/medio riesgo. Cada trabajador tiene un QR en su chaleco que, al escanearse desde cualquier celular, abre una ficha pública con su información esencial de emergencia — sin instalar ninguna app.

**Stack:** Next.js 16 (App Router) + TypeScript, Firestore (Firebase), Firebase Auth, Tailwind CSS v4, `qrcode`, `next-intl`.

## 1. Configurar Firebase

Necesitas un proyecto de Firebase con **Firestore** y **Authentication** habilitados.

1. Ve a [console.firebase.google.com](https://console.firebase.google.com) → crea un proyecto (o usa uno existente).
2. **Firestore Database** → crear base de datos (modo producción, cualquier región).
3. **Authentication** → Sign-in method → habilita **Correo electrónico/contraseña**.
4. **Authentication** → Users → agrega manualmente el/los usuarios que administrarán el panel (RRHH/supervisores). No hay registro público — las cuentas se crean a mano desde la consola.
5. **Configuración del proyecto** (ícono de engranaje) → **Tus apps** → agrega una app **Web** → copia los valores del `firebaseConfig` que te da.
6. **Configuración del proyecto** → **Cuentas de servicio** → **Generar nueva clave privada** → descarga el JSON. De ahí necesitas `project_id`, `client_email` y `private_key`.
7. Despliega las reglas de seguridad (`firestore.rules` en la raíz del repo) con la [Firebase CLI](https://firebase.google.com/docs/cli):

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add   # selecciona tu proyecto
   firebase deploy --only firestore:rules
   ```

## 2. Variables de entorno

```bash
cp .env.local.example .env.local
```

Completa `.env.local` con:
- Los 6 valores `NEXT_PUBLIC_FIREBASE_*` (del paso 5).
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (del paso 6 — la `private_key` va entre comillas dobles tal cual, con sus `\n`).
- `NEXT_PUBLIC_SITE_URL` — la URL pública del sitio (se usa para construir la URL codificada en cada QR). En local: `http://localhost:3000`.

`.env.local` nunca se sube a git (`.gitignore` ya lo excluye).

## 3. Instalar y correr en local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

### Datos de prueba (opcional)

Con `.env.local` ya completo:

```bash
node --env-file=.env.local scripts/seed.mjs
```

Crea 3 trabajadores de ejemplo y te imprime en consola las URLs `/perfil/[workerId]` para probarlas.

## 4. Cómo funciona

- **`/perfil/[workerId]`** — ficha pública. El Server Component llama a `getPublicWorkerProfile()` (`src/lib/worker-profile.ts`), que usa el **Admin SDK** para leer Firestore y devuelve solo los campos permitidos. Si `active` es `false`, muestra "perfil no disponible" sin exponer datos.
- **`/api/workers/[workerId]`** — el mismo gatekeeper expuesto como JSON, por si algo más lo necesita consumir.
- **`/api/qr/[workerId]`** — genera el QR (PNG 512×512 por defecto, `?format=svg` para vectorial) que codifica únicamente la URL del perfil.
- **`/admin`** — login con Firebase Auth. **`/admin/dashboard`** — listado con buscador y filtros. **`/admin/workers/new`** y **`/admin/workers/[id]`** — alta/edición; el CRUD usa el SDK cliente de Firestore directamente desde el navegador, protegido por `firestore.rules` (solo usuarios autenticados pueden leer/escribir la colección `workers`). Los usuarios públicos nunca tienen acceso directo a Firestore — solo pasan por el gatekeeper del servidor.
- **`workerId`** — 8 caracteres, alfabeto sin ambigüedades (`23456789abcdefghjkmnpqrstuvwxyz`), generado con `nanoid` al crear el trabajador. No es secuencial ni adivinable.
- **Idioma** — selector ES/EN (ícono de globo, esquina superior derecha) implementado 100% en cliente con `next-intl` + `localStorage`, para que cambiar de idioma no recargue la página ni cambie la URL del QR.

## 5. Desplegar en Vercel

1. Sube el repo a GitHub/GitLab/Bitbucket.
2. En [vercel.com](https://vercel.com) → **Add New Project** → importa el repo.
3. En **Environment Variables**, agrega las mismas variables de `.env.local`:
   - Las 6 `NEXT_PUBLIC_FIREBASE_*`
   - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (pega la clave privada completa, con `\n` literales — Vercel la preserva como string; el código ya la convierte a saltos de línea reales)
   - `NEXT_PUBLIC_SITE_URL` → la URL final de producción (ej. `https://tu-proyecto.vercel.app`, o tu dominio propio). Los QR generados usan este valor, así que confírmalo antes de imprimir chalecos.
4. Deploy. Vercel detecta Next.js automáticamente (build command `next build`, sin configuración extra).
5. Si usas un dominio propio, actualiza `NEXT_PUBLIC_SITE_URL` y vuelve a desplegar antes de generar/imprimir los QR definitivos.

## Notas de seguridad

- El seguro (`insurance`) solo expone `coverageType` e `insurer` en el perfil público — nunca número de póliza, DNI ni montos.
- La colección `workers` nunca se lista ni se lee sin autenticación (`firestore.rules`); el perfil público siempre pasa por el Admin SDK en el servidor.
- No se almacena historial médico completo, número de identificación nacional ni dirección — solo lo accionable en una emergencia.
