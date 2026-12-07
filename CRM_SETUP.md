# CRM — puesta en marcha

El CRM vive en `/crm/` (una app de React aparte, separada de la landing estática) y
usa Firebase (gratis) para el login de clientes y la base de datos. Mientras no completes
estos pasos, `npm run dev` lo corre contra un emulador local, sin tocar nada real.

El proyecto real ya está creado: **viva-digital-crm** (plan Spark, gratis). Lo que sigue
es para dejarlo publicado y usable.

## 1. Conectar el proyecto a tu código

- Copiá `.env.example` a `.env.local` y completá los datos de la app web del proyecto
  (Firebase Console → ⚙️ Configuración del proyecto → tus apps → Web), con
  `VITE_USE_FIREBASE_EMULATOR=false`.
- Si alguna vez cambiás de proyecto de Firebase, actualizá también `.firebaserc`.

## 2. Dar de alta clientes

Ya no hace falta ni un script ni una Service Account (la política de la organización
no permite generarlas): desde el CRM, logueada como admin, entrá a **Clientes → + Nuevo
cliente** y completá nombre, email y contraseña. Eso crea su cuenta y se la podés pasar
por WhatsApp.

Tu propio usuario admin (info@vivadigital.com.ar) ya está creado a mano en Firebase
Authentication + un documento en Firestore (`users/<uid>`, `role: "admin"`). Si alguna vez
necesitás otro admin, se da de alta igual: un usuario en Authentication + ese mismo
documento en Firestore con `role: "admin"`.

## 3. Publicar en GitHub Pages

En GitHub, **Settings → Secrets and variables → Actions**, cargá estos 6 secrets con
los mismos valores del paso 1: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`,
`VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`,
`VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`. El workflow
(`.github/workflows/deploy.yml`) ya los usa en el build. Después de mergear, el CRM queda en
`https://vivadigital.com.ar/crm/`.

## Si cambiás las reglas de seguridad

```bash
npx firebase-tools login                                          # una vez
npx firebase-tools deploy --only firestore:rules --project viva-digital-crm
```

## Para desarrollar / probar sin tocar nada real

```bash
npm run crm:emulators          # levanta Auth + Firestore local (necesita Java: brew install openjdk)
npm run dev                    # con VITE_USE_FIREBASE_EMULATOR=true en .env.local
```

Con el emulador, el primer admin y los clientes de prueba se cargan desde la consola
local del emulador (se abre sola al correr `crm:emulators`, normalmente en
`http://127.0.0.1:4001`) — mismos dos pasos que en producción: un usuario en Auth +
su documento en Firestore.

## Cómo funciona (por si lo tenés que tocar)

- `clients` / `users` / `pieces` / `requests` / `comments`: las 5 colecciones de Firestore (ver `src/crm/lib/data.js`).
- Sólo una sesión ya logueada como admin puede crear clientes y usuarios nuevos (`firestore.rules` + `src/crm/lib/adminAccounts.js`, que usa una app de Firebase "secundaria" para no desloguear a la admin al crear la cuenta del cliente).
- Las imágenes no se suben a ningún lado: cada pieza guarda el link para compartir de Drive, y `src/crm/lib/drive.js` arma la URL de miniatura al vuelo. El archivo tiene que estar compartido como "Cualquiera con el enlace puede ver".
- Estados de una pieza: En diseño → En revisión → Aprobado → Publicado (`ESTADOS` en `src/crm/lib/data.js`).
