# 🚀 Integración de APIs Backend (SOA) – Proyecto SENTIR (Móvil / Tópicos)

¡Hola equipo de **Tópicos (Móvil)**!  
Este paquete contiene todo lo necesario para que integren su aplicación Android (`com.sudo.sentir`) con las **4 APIs del Backend SOA**, ya desplegadas en la nube (Vercel) y conectadas a PostgreSQL (Supabase).

---

## 🌐 Enlaces Oficiales en Producción (24/7)

* **URL Base para Retrofit (Android):**  
  `https://sentir-soa.vercel.app/api/v1/`
* **Documentación Interactiva (Swagger UI):**  
  [https://sentir-soa.vercel.app/api-docs](https://sentir-soa.vercel.app/api-docs)
* **Especificación OpenAPI / Swagger JSON (para importar en Postman):**  
  [https://sentir-soa.vercel.app/api-docs.json](https://sentir-soa.vercel.app/api-docs.json) *(también adjunto en este `.rar` como `swagger.json`)*

> **Nota para Android:** Al estar publicado con **HTTPS**, funciona directamente tanto en el **Emulador de Android Studio** como en **celulares físicos** con WiFi o datos móviles (no necesitan configurar `localhost` ni `10.0.2.2`). Solo asegúrense de tener `<uses-permission android:name="android.permission.INTERNET" />` en su `AndroidManifest.xml`.

---

## 📦 Contenido de este paquete

1. `README.md` — Esta guía de integración paso a paso.
2. `swagger.json` — Contrato OpenAPI 3.0 para importar directamente en **Postman** (`Import -> Upload Files`).
3. `SentirApiService.kt` — Interfaz **Retrofit** y modelos **Kotlin** listos para copiar en su proyecto Android.

---

## 🧩 Catálogo de las 4 APIs y Endpoints

### 1️⃣ `SolicitudService` — Gestión y Priorización de Solicitudes
Alimenta la **Pantalla 1 (Listado y Badges de Prioridad)** y la **Pantalla 3 (Detalle Completo)**.

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/v1/solicitudes` | Lista todas las solicitudes y devuelve `resumenPrioridades` (`critica`, `alta`, `media`). Acepta filtros opcionales `?estado=PENDIENTE&prioridad=CRITICA`. |
| `GET` | `/api/v1/solicitudes/resumen-prioridades` | Devuelve únicamente los contadores numéricos superiores. |
| `GET` | `/api/v1/solicitudes/{id}` | Devuelve el detalle completo de una solicitud (ej. `SOL-104`), incluyendo descripción, dirección y coordenadas. |
| `POST` | `/api/v1/solicitudes` | Crea una nueva solicitud de emergencia. |
| `PATCH` | `/api/v1/solicitudes/{id}/prioridad` | Reclasifica la prioridad (`CRITICA`, `ALTA`, `MEDIA`). |
| `DELETE` | `/api/v1/solicitudes/{id}` | Elimina una solicitud por su ID. |

**Ejemplo de respuesta `GET /api/v1/solicitudes`:**
```json
{
  "ok": true,
  "total": 4,
  "resumenPrioridades": { "critica": 2, "alta": 1, "media": 1 },
  "data": [
    {
      "id": "SOL-104",
      "tipo": "Rescate",
      "tipoEmergencia": "Rescate",
      "subtipo": "Atrapado en Estructura",
      "descripcion": "Extracción de escombros y atención por colapso de pared interna.",
      "direccion": "Calle 45 # 12-88",
      "sector": "Sector Norte",
      "coordenadas": { "latitud": 4.6097, "longitud": -74.0817 },
      "personas": 3,
      "cantidadPersonas": 3,
      "estado": "PENDIENTE",
      "prioridad": "CRITICA"
    }
  ]
}
```
*(Nota: El backend incluye tanto `tipo` como `tipoEmergencia`, y `personas` como `cantidadPersonas`, para facilitar la compatibilidad con sus modelos Kotlin).*

---

### 2️⃣ `AfectadosService` — Consulta y Triaje de Personas Afectadas
Alimenta la **Pantalla 5 (Registro y Triaje de Afectados)**.

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/v1/solicitudes/{id}/afectados` | Lista las personas asociadas a una solicitud (ej. `SOL-023`). |
| `POST` | `/api/v1/solicitudes/{id}/afectados` | Registra una nueva persona afectada en una solicitud (genera el ID automáticamente). |
| `PUT` | `/api/v1/afectados/{id}/estado` | Actualiza el estado médico (`Herida`, `Estable`, `Evacuada`, `Atendida`) y la observación técnica de una persona (ej. `PER-023-1`). |

**Ejemplo de petición `POST /api/v1/solicitudes/SOL-023/afectados`:**
```json
{
  "alias": "Persona #4",
  "genero": "Femenino",
  "edadAprox": 31,
  "estado": "Herida",
  "observacionTecnica": "Paciente valorada en el lugar."
}
```

**Ejemplo de petición `PUT /api/v1/afectados/PER-023-1/estado`:**
```json
{
  "estado": "Atendida",
  "observacionTecnica": "Paciente estable. Laceración en brazo derecho atendida e inmovilizada."
}
```

---

### 3️⃣ `AtencionEmergenciaService` — Proceso Operativo y Cierre
Alimenta el cambio de estado de la **Pantalla 4** y el resumen final de la **Pantalla 6 (Cierre e Historial)**.

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `PATCH` | `/api/v1/solicitudes/{id}/estado` | Cambia el estado operativo de la solicitud (`PENDIENTE`, `EN_PROCESO`, `ATENDIDA`), útil al presionar *"Arribo al Lugar de Emergencia"*. |
| `POST` | `/api/v1/solicitudes/{id}/cierre` | Finaliza la atención, marca la solicitud como `ATENDIDA`, calcula el tiempo total de respuesta (`18 Minutos`) y retorna el resumen de las personas. |

---

### 4️⃣ `GeoRutasService` — Mapa Operativo y Rutas Google Maps
Alimenta la **Pantalla 2 (Mapa Operativo)** y la **Pantalla 4 (Navegación GPS)**.

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/v1/geo/zonas-riesgo` | Devuelve los vértices de polígonos (`poligonoGoogleMaps`: arreglo de `{lat, lng}`) para pintar las zonas rojas de peligro en Google Maps. |
| `GET` | `/api/v1/geo/puntos-atencion` | Devuelve los marcadores de puestos médicos y albergues con `{lat, lng}`. |
| `GET` | `/api/v1/geo/ruta-google-maps/{idSolicitud}` | Acepta `?origenLat=4.6050&origenLng=-74.0860`. Devuelve distancia, duración, hora estimada de llegada, indicación actual, `polylinePuntos` para trazar la línea azul en `GoogleMap` y `googleMapsIntentUri` para abrir Google Maps nativo. |

---

## 🧪 Cómo probarlo en 1 minuto antes de programar

1. Abran **[https://sentir-soa.vercel.app/api-docs](https://sentir-soa.vercel.app/api-docs)** en su navegador.
2. En cualquier endpoint, hagan clic en **"Try it out"** $\rightarrow$ **"Execute"**.
3. También pueden abrir **Postman**, ir a **Import**, seleccionar el archivo **`swagger.json`** incluido en este `.rar`, y probar los `GET`, `POST`, `PUT`, `PATCH` y `DELETE`.

---

## 📱 Cómo integrarlo rápido en Android Studio (Kotlin + Retrofit)

1. Agreguen Retrofit y Gson en su `build.gradle.kts` (módulo `:app`):
   ```kotlin
   implementation("com.squareup.retrofit2:retrofit:2.11.0")
   implementation("com.squareup.retrofit2:converter-gson:2.11.0")
   ```
2. Copien el archivo **`SentirApiService.kt`** adjunto en este paquete dentro de su proyecto.
3. Inicialicen Retrofit apuntando a `https://sentir-soa.vercel.app/api/v1/` (ya viene configurado en `SentirApiClient` dentro del archivo `.kt`).
4. Llamen las funciones desde su `ViewModel` usando corrutinas (`viewModelScope.launch { ... }`).

¡Cualquier ajuste de campos que necesiten en el JSON nos avisan y lo coordinamos! — **Equipo SOA**.
