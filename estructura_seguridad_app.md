# Estructura y Auditoría de Seguridad: Urbania Fit

Esta guía detalla la arquitectura de la aplicación **Urbania Fit** enfocándose en cómo puedes identificar anomalías, vulnerabilidades y fallos de seguridad utilizando herramientas automatizadas y comandos de **Claude Code** (`claude`).

---

## 📂 Mapa de la Aplicación y Componentes Críticos

La aplicación sigue una arquitectura desacoplada donde la interfaz gráfica (UI) nunca accede directamente a la base de datos o al motor de entrenamiento, sino a través de hooks, stores y repositorios abstractos.

```
urbania-fit/
├── app/                  # Rutas de Expo Router (Navegación y flujo de pantallas)
├── src/
│   ├── auth/             # Autenticación (Supabase Auth, mapeo de errores y sincronización)
│   ├── engine/           # Lógica pura de entrenamiento (POJOs, sin I/O, 100% testeable)
│   ├── data/             # Datos locales (SQLite DB, seed, migraciones y repositorios)
│   │   ├── db/           # SQLite cliente, esquema SQL y semilla
│   │   └── repositories/ # Abstracción de datos (interfaces y queries SQLite)
│   ├── stores/           # Zustand (Estados globales de Auth, Perfil, Sesión activa)
│   ├── lib/              # Inicializadores de clientes (Supabase, SecureStore, etc.)
│   └── theme/            # Tokens de diseño y proveedores de paletas
```

### Archivos Críticos para la Seguridad

| Archivo / Carpeta | Propósito de Seguridad | Ubicación |
|---|---|---|
| **Variables de Entorno** | Almacena claves anon y URL de Supabase | [.env](file:///e:/TRABAJO/PROYECTOS/APPS/DESARROLLO/URBANIA_FIT_V1/urbania-fit/.env) |
| **Cliente de Supabase** | Inicializa la sesión y configura el almacenamiento | [supabase.ts](file:///e:/TRABAJO/PROYECTOS/APPS/DESARROLLO/URBANIA_FIT_V1/urbania-fit/src/lib/supabase.ts) |
| **Controlador de Auth** | Modifica estados de sesión, Google Login y redirecciones | [supabaseAuth.ts](file:///e:/TRABAJO/PROYECTOS/APPS/DESARROLLO/URBANIA_FIT_V1/urbania-fit/src/auth/supabaseAuth.ts) |
| **Sincronización Local** | Genera registros espejo en la base de datos local SQLite | [ensureLocalUser.ts](file:///e:/TRABAJO/PROYECTOS/APPS/DESARROLLO/URBANIA_FIT_V1/urbania-fit/src/auth/ensureLocalUser.ts) |
| **Esquema de Base de Datos** | Tabla `users` y lógica de migraciones locales | [schema.sql.ts](file:///e:/TRABAJO/PROYECTOS/APPS/DESARROLLO/URBANIA_FIT_V1/urbania-fit/src/data/db/schema.sql.ts) |
| **Repositorio de Usuarios** | Consultas SQL directas sobre usuarios y credenciales | [userRepo.ts](file:///e:/TRABAJO/PROYECTOS/APPS/DESARROLLO/URBANIA_FIT_V1/urbania-fit/src/data/repositories/sqlite/userRepo.ts) |

---

## 🔒 Análisis de Riesgos y Puntos de Vulnerabilidad

A continuación se presentan los riesgos de seguridad potenciales para esta arquitectura específica (Expo + SQLite + Supabase) y cómo auditarlos.

### 1. Fuga de Credenciales y Tokens en Local Storage (Riesgo Alto en Dispositivos)
*   **Problema:** Debido a que los JWT de Supabase exceden los 2048 bytes (el límite seguro en ciertos dispositivos Android que usa `SecureStore`), la sesión se persiste usando `AsyncStorage` en [supabase.ts](file:///e:/TRABAJO/PROYECTOS/APPS/DESARROLLO/URBANIA_FIT_V1/urbania-fit/src/lib/supabase.ts). `AsyncStorage` almacena la información en texto plano en el sistema de archivos de la app.
*   **Mitigación:** Para una aplicación de fitness, guardar tokens de sesión en texto plano en la sandbox de la aplicación móvil es un estándar aceptable. Sin embargo, en dispositivos rooteados/jailbroken, otros procesos podrían llegar a leerlo.
*   **Auditoría:** Verificar que ningún dato sensible adicional (como contraseñas, información médica privada del usuario, o claves de API) se guarde en `AsyncStorage`. Todo lo que requiera seguridad extrema debe pasar por `expo-secure-store`.

### 2. Inyección SQL en SQLite Local (Riesgo Medio)
*   **Problema:** Aunque la base de datos sea local, concatenar strings creados a partir de entradas de usuario en comandos SQL puede provocar inyecciones SQL que corrompan o expongan la base de datos local.
*   **Mitigación:** Asegurar que todos los repositorios en `src/data/repositories/sqlite/` utilicen consultas parametrizadas (valores pasados en un array `?` y nunca concatenados).
*   **Auditoría:** Rastrear llamadas a `db.runAsync()`, `db.execAsync()`, `db.getFirstAsync()` y `db.getAllAsync()`.

### 3. Exposición de Claves de Supabase en Git (Riesgo Alto en Producción)
*   **Problema:** Guardar por error claves de servicio de Supabase (`service_role`) en lugar de la clave anónima pública. La clave `service_role` tiene bypass completo de RLS (Row Level Security) y comprometería toda tu base de datos cloud.
*   **Mitigación:** Asegurar que en [.env](file:///e:/TRABAJO/PROYECTOS/APPS/DESARROLLO/URBANIA_FIT_V1/urbania-fit/.env) solo existan variables que empiecen con `EXPO_PUBLIC_` (visibles en el bundle de Expo) y que únicamente contengan la clave `anon` pública.
*   **Auditoría:** Verificar el archivo `.gitignore` y auditar que el archivo `.env` nunca se suba al repositorio.

### 4. Seguridad en la Migración Futura a Supabase Cloud (Riesgo Crítico en Fase de Deploy)
*   **Problema:** Actualmente, los datos personales de salud y rutinas se guardan en SQLite local. Cuando migres los datos a Supabase en la nube (ver plan en [SUPABASE_MIGRATION.md](file:///e:/TRABAJO/PROYECTOS/APPS/DESARROLLO/URBANIA_FIT_V1/urbania-fit/SUPABASE_MIGRATION.md)), si no configuras Row Level Security (RLS) en Postgres, cualquier usuario autenticado podría modificar o leer las rutinas y perfiles de otros usuarios.
*   **Mitigación:** Activar RLS en cada tabla de Supabase y definir políticas (`POLICIES`) donde `auth.uid() = user_id`.

---

## 🛠️ Cheatsheet para Claude Code (Comandos y Prompts)

Cuando trabajes con Claude Code en la consola de comandos (`claude`), puedes correr estas búsquedas y análisis rápidos para detectar anomalías y agujeros de seguridad.

### 1. Buscar Posibles Inyecciones SQL (Concatenación de Strings)
Pídele a Claude Code buscar patrones donde se construyan queries SQL usando variables dinámicas en lugar de parámetros `?`.

*   **Comando de búsqueda directa (en la shell de Claude Code):**
    ```bash
    git grep -E "runAsync\(.*\\\$.*\"|getFirstAsync\(.*\\\$.*\"|getAllAsync\(.*\\\$.*\"" urbania-fit/src/
    ```
*   **Prompt para Claude Code:**
    > *"Revisa los repositorios SQLite en `urbania-fit/src/data/repositories/sqlite/` y verifica si alguna consulta SQL concatenando strings de variables (como `$` en backticks o `+`) podría permitir inyección SQL. Confirma si todas usan parámetros parametrizados `?`."*

### 2. Verificar Fugas de Variables y Configuración de Supabase
Auditar que no se estén exponiendo llaves privadas o que el cliente de Supabase no tenga configuraciones inseguras.

*   **Prompt para Claude Code:**
    > *"Analiza el archivo `urbania-fit/src/lib/supabase.ts` y las variables de entorno de `urbania-fit/.env`. Verifica si las llaves configuradas corresponden a la clave pública `anon` y confirma que la clave de servicio (`service_role`) no esté expuesta en ningún lado del código."*

### 3. Auditar la Protección de Rutas y Bypass de Onboarding/Auth
Expo Router controla los accesos y redirecciones en base al estado de autenticación en Zustand. Es importante verificar que un usuario deslogueado no pueda acceder a las rutas de las pestañas (`(tabs)`) manipulando el ruteador.

*   **Prompt para Claude Code:**
    > *"Audita el archivo raíz de enrutamiento `urbania-fit/app/index.tsx` y el layout principal. Explica cómo se protegen las rutas privadas bajo `(tabs)` y `(setup)` de accesos no autenticados y si existe algún caso borde donde un usuario deslogueado pueda saltarse el login o el setup wizard."*

### 4. Búsqueda de Secretos en el Historial de Commits
Antes de subir cambios a producción, asegúrate de que no queden claves viejas comprometidas en el historial local de git.

*   **Comando en Claude Code:**
    ```bash
    git log -p -S "supabase" --all
    ```
    *(Este comando busca en todo el historial cualquier commit que haya agregado o removido texto que contenga 'supabase', útil para verificar si en commits anteriores expusiste claves reales).*

### 5. Escaneo de Dependencias Vulnerables
Expo y React Native actualizan paquetes con frecuencia. Claude Code puede revisar si hay paquetes obsoletos o vulnerabilidades conocidas en el árbol de dependencias de `package.json`.

*   **Comando en Claude Code:**
    ```bash
    npm audit --prefix urbania-fit
    ```
*   **Prompt para Claude Code:**
    > *"Ejecuta un diagnóstico de dependencias con npm audit y explícame si hay alguna vulnerabilidad crítica en los paquetes npm instalados (como react-native o expo-sqlite) y cómo podemos corregirla."*
