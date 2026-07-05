# Guía: configurar Supabase + Google (hacer una sola vez, en orden)

El código ya está listo. Falta que completes estos pasos en las webs de Supabase y Google. Sin esto, el login (email y Google) no funciona: la app mostrará errores de conexión.

## 1. Crear el proyecto en Supabase

1. Entrá a https://supabase.com y logueate.
2. Botón **New project** → nombre: `urbania-fit` → región: elegí una cercana (por ej. South America / São Paulo) → inventá una **contraseña de base de datos y guardala en un lugar seguro**.
3. Esperá 1-2 minutos a que el proyecto termine de crearse.

## 2. Copiar las claves al archivo .env

1. En el proyecto de Supabase: menú **Project Settings** (engranaje) → **API Keys**.
2. Copiá la **Project URL** (algo como `https://abcd1234.supabase.co`).
3. Copiá la clave **anon** (o "Publishable key", `sb_publishable_...` — cualquiera de las dos sirve).
4. Abrí el archivo `urbania-fit/.env` de este proyecto y pegalas así:

```
EXPO_PUBLIC_SUPABASE_URL=https://abcd1234.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=la_clave_que_copiaste
```

5. Si la app estaba corriendo, cerrala y volvé a arrancarla (`npm start`) para que tome los valores.

## 3. Desactivar la confirmación por email

1. En Supabase: **Authentication → Sign In / Providers → Email**.
2. Desactivá **"Confirm email"** y guardá.
   (Así el registro entra directo sin esperar un correo de confirmación. Antes de publicar la app conviene reactivarlo.)

## 4. Preparar Google (parte Supabase)

1. En Supabase: **Authentication → Sign In / Providers → Google**.
2. Vas a ver una **Callback URL** (algo como `https://abcd1234.supabase.co/auth/v1/callback`). **Copiala.** No cierres esta pestaña.

## 5. Crear las credenciales en Google Cloud

1. Entrá a https://console.cloud.google.com con tu cuenta de Google.
2. Creá un proyecto nuevo (nombre: `urbania-fit`).
3. Menú **APIs y servicios → Pantalla de consentimiento OAuth**:
   - Tipo de usuario: **Externo**.
   - Nombre de la app: `Urbania Fit`; email de asistencia: el tuyo. Guardá.
   - Dejala en modo "Testing" y agregate a vos mismo como **test user** (tu email de Google).
4. **APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth**:
   - Tipo de aplicación: **Aplicación web**.
   - En **URIs de redireccionamiento autorizados** pegá la Callback URL que copiaste en el paso 4.
   - Crear → te muestra un **ID de cliente** y un **Secreto de cliente**. Copiá los dos.

## 6. Activar Google en Supabase

1. Volvé a la pestaña de Supabase del paso 4.
2. Activá **Enable Sign in with Google**, pegá el **Client ID** y el **Client Secret** de Google, y guardá (**Save**).

## 7. URLs permitidas

1. En Supabase: **Authentication → URL Configuration**.
2. **Site URL**: `http://localhost:8081`
3. En **Redirect URLs** agregá estas entradas:
   - `http://localhost:8081/**`
   - `urbaniafit://**`
   - Cuando pruebes en el celular con Expo Go: la app muestra en la consola una URL tipo `exp://192.168.x.x:8081` — agregá esa también (con `/**` al final). Ojo: cambia si cambia la IP de tu compu.

## 8. Probar

1. En la carpeta `urbania-fit`: `npx expo start --web` → se abre en el navegador.
2. Probá: crear cuenta con email → debería entrar directo al asistente de configuración.
3. Probá el botón **Continuar con Google** → te lleva a Google → volvés logueado.
4. Probá "¿Olvidó su contraseña?" → llega un email → el link abre la pantalla de nueva contraseña.

Notas:
- El email de recuperación lo manda Supabase con un límite bajo (2-4 por hora) — suficiente para probar.
- Las cuentas creadas antes de este cambio (mock local) no existen en Supabase: hay que registrarse de nuevo.
