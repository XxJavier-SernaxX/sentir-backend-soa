const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  ImageRun,
  PageBreak
} = require('docx');

const BLACK = "000000";
const LIGHT_GRAY = "F2F2F2";
const HEADER_GRAY = "E6E6E6";
const BORDER = "888888";

function h1(text) {
  return new Paragraph({
    spacing: { before: 280, after: 120 },
    children: [new TextRun({ text, bold: true, size: 28, color: BLACK })]
  });
}
function h2(text) {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    children: [new TextRun({ text, bold: true, size: 23, color: BLACK })]
  });
}
function p(content, opts = {}) {
  const children = Array.isArray(content)
    ? content.map(c => (c instanceof TextRun ? c : new TextRun({ text: String(c), color: BLACK })))
    : [new TextRun({ text: content, color: BLACK })];
  return new Paragraph({ children, spacing: { before: 60, after: 80, line: 260 }, ...opts });
}
function bullet(title, desc) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 50, after: 50 },
    children: [
      new TextRun({ text: title + ": ", bold: true, color: BLACK }),
      new TextRun({ text: desc, color: BLACK })
    ]
  });
}
function callout(title, body) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: BLACK },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: BLACK },
      right: { style: BorderStyle.SINGLE, size: 4, color: BLACK },
      left: { style: BorderStyle.SINGLE, size: 18, color: BLACK }
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: LIGHT_GRAY, type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 100, left: 150, right: 150 },
            children: [
              new Paragraph({ children: [new TextRun({ text: title, bold: true, color: BLACK, size: 21 })], spacing: { after: 40 } }),
              new Paragraph({ children: [new TextRun({ text: body, color: BLACK, size: 19 })] })
            ]
          })
        ]
      })
    ]
  });
}
function codeBlock(codeText) {
  const lines = codeText.split('\n');
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
      left: { style: BorderStyle.SINGLE, size: 12, color: BLACK },
      right: { style: BorderStyle.SINGLE, size: 4, color: BORDER }
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: "FAFAFA", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: lines.map(line => new Paragraph({
              spacing: { before: 0, after: 0, line: 220 },
              children: [new TextRun({ text: line, font: "Consolas", size: 17, color: BLACK })]
            }))
          })
        ]
      })
    ]
  });
}
function styledTable(headers, rowsData) {
  const headerRow = new TableRow({
    children: headers.map(h => new TableCell({
      shading: { fill: HEADER_GRAY, type: ShadingType.CLEAR },
      margins: { top: 100, bottom: 100, left: 100, right: 100 },
      children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: BLACK, size: 19 })], alignment: AlignmentType.CENTER })]
    }))
  });
  const bodyRows = rowsData.map((row, idx) => new TableRow({
    children: row.map(cell => new TableCell({
      shading: { fill: idx % 2 === 0 ? "FFFFFF" : LIGHT_GRAY, type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      children: [new Paragraph({ children: [new TextRun({ text: cell, size: 18, color: BLACK })] })]
    }))
  }));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: BLACK },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: BLACK },
      left: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
      right: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: BORDER },
      insideVertical: { style: BorderStyle.SINGLE, size: 2, color: BORDER }
    },
    rows: [headerRow, ...bodyRows]
  });
}
function embedImageIfExists(filename, widthPx, heightPx, caption) {
  const fullPath = path.join(__dirname, filename);
  if (!fs.existsSync(fullPath)) return [];
  const data = fs.readFileSync(fullPath);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 60 },
      children: [new ImageRun({ data, transformation: { width: widthPx, height: heightPx } })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 140 },
      children: [new TextRun({ text: caption, italics: true, size: 18, color: BLACK })]
    })
  ];
}

async function generate() {
  const children = [
    // ================= PORTADA =================
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 500, after: 200 },
      children: [new TextRun({ text: "Asignatura: Arquitectura Orientada a Servicios (SOA)", size: 22, color: BLACK })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 140 },
      children: [new TextRun({ text: "DOCUMENTO TÉCNICO FINAL", bold: true, size: 40, color: BLACK })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 140 },
      children: [new TextRun({ text: "Proyecto SENTIR – Módulo Equipo de Emergencias (Backend SOA)", bold: true, size: 28, color: BLACK })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
      children: [new TextRun({ text: "Articulación con Desarrollo Móvil (Tópicos – Equipo 1: SGE Móvil / com.sudo.sentir)", italics: true, size: 21, color: BLACK })]
    }),
    styledTable(
      ["Campo", "Detalle"],
      [
        ["Asignatura", "Arquitectura Orientada a Servicios (SOA)"],
        ["Proyecto / Módulo", "SENTIR – Backend para Equipo de Emergencias en Terreno"],
        ["Integrantes (Equipo SOA)", "[Integrante 1]\n[Integrante 2]\n[Integrante 3]"],
        ["Equipo Contraparte (Tópicos)", "Yohan Camilo Barbosa Mejía, Juan José Lozano Delgado, Carlos Mario Quintero Trigos, Brayyan Enrique Bonilla Carmona"],
        ["Repositorio GitHub", "https://github.com/XxJavier-SernaxX/sentir-backend-soa"],
        ["Fecha", "Diciembre de 2026"]
      ]
    ),
    new Paragraph({ children: [new PageBreak()] }),

    // ================= 1. INFORMACIÓN GENERAL =================
    h1("1. Información general del proyecto"),
    h2("1.1 Nombre del módulo e integrantes"),
    p([
      new TextRun({ text: "Módulo: ", bold: true, color: BLACK }),
      new TextRun({ text: "SENTIR – Servicios Backend para Atención de Emergencias en Terreno (articulado con el Equipo 1 de Desarrollo Móvil / Tópicos).", color: BLACK })
    ]),
    p([
      new TextRun({ text: "Integrantes del equipo SOA: ", bold: true, color: BLACK }),
      new TextRun({ text: "[Completar nombres completos de los integrantes].", color: BLACK })
    ]),

    h2("1.2 Descripción del problema"),
    p("Durante situaciones de emergencia o desastres, los equipos de primera respuesta en terreno reciben reportes desordenados y carecen de una herramienta centralizada para priorizar las solicitudes más críticas, visualizar zonas de peligro, registrar el estado médico (triaje) de cada persona afectada y documentar el cierre operativo. La aplicación móvil (Tópicos) requiere consumir servicios desacoplados que gestionen la lógica de negocio, la persistencia en la nube y las respuestas estandarizadas."),

    h2("1.3 Objetivo"),
    p("Diseñar, implementar, documentar y desplegar en la nube una arquitectura de servicios REST orientada a servicios (SOA) respaldada por PostgreSQL (Supabase) y documentada con OpenAPI 3.0 (Swagger), que suministre las operaciones necesarias para el consumo de la aplicación móvil SENTIR."),

    h2("1.4 Alcance y funcionalidades principales"),
    bullet("Gestión y priorización de solicitudes", "Listado con filtros por estado/prioridad, contadores precalculados (Crítica, Alta, Media), creación, consulta de detalle, reclasificación y eliminación."),
    bullet("Consulta y triaje de personas afectadas", "Consulta de víctimas por incidente y actualización de estado clínico (Herida, Estable, Evacuada, Atendida) con observaciones técnicas."),
    bullet("Orquestación de atención y cierre", "Transición operativa del incidente (PENDIENTE → EN_PROCESO → ATENDIDA) y generación del resumen final de cierre."),
    bullet("Información geográfica y soporte de rutas", "Entrega de polígonos de zonas de riesgo, puntos de atención médica y datos de ruta compatibles con Google Maps."),

    // ================= 2. DISEÑO DE LA ARQUITECTURA SOA =================
    h1("2. Diseño de la arquitectura SOA"),
    p("La arquitectura implementada sigue los principios de desacoplamiento, contrato explícito y separación entre servicios de entidad, tarea y utilidad, desplegada en modalidad serverless sobre Vercel y conectada a PostgreSQL en Supabase:"),
    ...embedImageIfExists("diagrama_arquitectura_soa.png", 580, 481, "Figura 1. Diagrama de la arquitectura SOA realmente implementada."),

    h2("2.1 Servicios identificados, responsabilidades y relaciones"),
    styledTable(
      ["Servicio SOA", "Clasificación", "Responsabilidad", "Dependencias / Comunicación"],
      [
        ["1. SolicitudService", "Servicio de Entidad", "Ciclo de vida de solicitudes, filtrado, contadores de prioridad y asignación de prioridad inicial.", "Lee y escribe en tabla public.solicitudes de Supabase."],
        ["2. AfectadosService", "Servicio de Entidad", "Consulta de víctimas asociadas a una solicitud y actualización de triaje/observaciones.", "Lee y escribe en public.personas_afectadas (FK a solicitudes)."],
        ["3. AtencionEmergenciaService", "Servicio de Tarea / Proceso", "Orquesta la transición operativa (EN_PROCESO, ATENDIDA) y consolida personas en el cierre.", "Interactúa con public.solicitudes y public.personas_afectadas."],
        ["4. GeoRutasService", "Servicio de Utilidad / Integración", "Entrega polígonos de riesgo, puestos de atención y estructura de ruta compatible con Google Maps.", "Lee public.zonas_riesgo, public.puntos_atencion y coordenadas de public.solicitudes."]
      ]
    ),
    p([
      new TextRun({ text: "Mecanismo de comunicación: ", bold: true, color: BLACK }),
      new TextRun({ text: "HTTP/HTTPS REST síncrono con intercambio de mensajes en formato JSON (Content-Type: application/json) y cabeceras CORS habilitadas.", color: BLACK })
    ]),

    // ================= 3. CATÁLOGO DE SERVICIOS Y API =================
    h1("3. Catálogo de servicios y API"),
    p([
      new TextRun({ text: "URL Base en Producción: ", bold: true, color: BLACK }),
      new TextRun({ text: "https://sentir-soa.vercel.app/api/v1", color: BLACK })
    ]),
    p([
      new TextRun({ text: "Documentación Interactiva Swagger UI: ", bold: true, color: BLACK }),
      new TextRun({ text: "https://sentir-soa.vercel.app/api-docs", color: BLACK })
    ]),
    styledTable(
      ["Servicio", "Método", "Endpoint", "Parámetros", "Códigos HTTP"],
      [
        ["SolicitudService", "GET", "/api/v1/solicitudes", "Query opcional: estado, prioridad", "200, 500"],
        ["SolicitudService", "GET", "/api/v1/solicitudes/resumen-prioridades", "Ninguno", "200, 500"],
        ["SolicitudService", "GET", "/api/v1/solicitudes/{id}", "Path: id (ej. SOL-104)", "200, 404, 500"],
        ["SolicitudService", "POST", "/api/v1/solicitudes", "Body JSON (tipoEmergencia, direccion, latitud, longitud...)", "201, 400, 500"],
        ["SolicitudService", "PATCH", "/api/v1/solicitudes/{id}/prioridad", "Path: id; Body: { prioridad }", "200, 400, 404, 500"],
        ["SolicitudService", "DELETE", "/api/v1/solicitudes/{id}", "Path: id", "200, 404, 500"],
        ["AfectadosService", "GET", "/api/v1/solicitudes/{id}/afectados", "Path: id de solicitud", "200, 500"],
        ["AfectadosService", "PUT", "/api/v1/afectados/{id}/estado", "Path: id persona; Body: { estado, observacionTecnica }", "200, 400, 404, 500"],
        ["AtencionEmergenciaService", "PATCH", "/api/v1/solicitudes/{id}/estado", "Path: id; Body: { estado }", "200, 400, 404, 500"],
        ["AtencionEmergenciaService", "POST", "/api/v1/solicitudes/{id}/cierre", "Path: id de solicitud", "200, 404, 500"],
        ["GeoRutasService", "GET", "/api/v1/geo/zonas-riesgo", "Ninguno", "200, 500"],
        ["GeoRutasService", "GET", "/api/v1/geo/puntos-atencion", "Ninguno", "200, 500"],
        ["GeoRutasService", "GET", "/api/v1/geo/ruta-google-maps/{idSolicitud}", "Path: idSolicitud; Query: origenLat, origenLng", "200, 404, 500"]
      ]
    ),

    // ================= 4. CONTRATOS E INTEGRACIÓN =================
    h1("4. Contratos e integración entre servicios"),
    p("La aplicación móvil de Tópicos actúa como servicio consumidor mediante Retrofit/JSON y el backend SOA en Vercel actúa como proveedor bajo el contrato OpenAPI 3.0 definido en swagger.json."),
    h2("4.1 Ejemplos de contratos JSON (Solicitud y Respuesta)"),
    p("A. Actualización de triaje de persona (PUT /api/v1/afectados/PER-104-1/estado):"),
    codeBlock(`// Request (App Móvil -> Backend SOA)\n{\n  "estado": "Herida",\n  "observacionTecnica": "Paciente estable. Presenta laceración leve en brazo derecho. Se inmoviliza."\n}\n\n// Response 200 OK (Backend SOA -> App Móvil)\n{\n  "ok": true,\n  "mensaje": "Estado actualizado exitosamente",\n  "data": {\n    "id": "PER-104-1",\n    "solicitudId": "SOL-104",\n    "alias": "Persona #1",\n    "estado": "Herida"\n  }\n}`),
    p("B. Validaciones y manejo de errores implementados:"),
    bullet("Validación de enumeraciones", "Si prioridad no pertenece a {CRITICA, ALTA, MEDIA} o estado de persona no pertenece a {Herida, Estable, Evacuada, Atendida}, el backend retorna HTTP 400 Bad Request con mensaje descriptivo."),
    bullet("Control de recursos inexistentes", "Si un ID no existe en PostgreSQL (ej. SOL-NO-EXISTE), se retorna HTTP 404 Not Found con { ok: false, mensaje }."),
    bullet("Normalización de contrato para Kotlin", "La función mapearSolicitud y mapearPersona devuelve sinónimos compatibles (tipo/tipoEmergencia, personas/cantidadPersonas, observacion/observacionTecnica) para evitar fallos de deserialización en Gson."),

    // ================= 5. MODELO DE DATOS Y PERSISTENCIA =================
    h1("5. Modelo de datos y persistencia"),
    p([
      new TextRun({ text: "Motor de base de datos: ", bold: true, color: BLACK }),
      new TextRun({ text: "PostgreSQL administrado en la nube mediante Supabase (Proyecto: SOA-Final). Además, el backend cuenta con un mecanismo de respaldo en memoria si ocurre indisponibilidad temporal de DNS/red hacia Supabase.", color: BLACK })
    ]),
    ...embedImageIfExists("diagrama_er_supabase.png", 580, 503, "Figura 2. Diagrama Entidad–Relación implementado en Supabase PostgreSQL."),
    styledTable(
      ["Tabla", "Atributos clave", "Relaciones y reglas"],
      [
        ["public.solicitudes", "id (PK), tipo_emergencia, subtipo, descripcion, direccion, sector, latitud, longitud, cantidad_personas, estado, prioridad, tiempo_respuesta_minutos, creado_en, actualizado_en", "Entidad padre; políticas RLS de lectura/escritura habilitadas."],
        ["public.personas_afectadas", "id (PK), solicitud_id (FK), alias, genero, edad_aprox, estado, observacion_tecnica, creado_en, actualizado_en", "Relación 1:N con public.solicitudes ON DELETE CASCADE."],
        ["public.zonas_riesgo", "id (PK), nombre, tipo_riesgo, nivel_gravedad, descripcion, poligono (JSONB), creado_en", "Almacena vértices [{lat, lng}] para dibujar polígonos en Google Maps."],
        ["public.puntos_atencion", "id (PK), nombre, tipo, distancia_aprox, latitud, longitud, creado_en", "Almacena marcadores de puestos médicos y albergues."]
      ]
    ),

    // ================= 6. IMPLEMENTACIÓN TECNOLÓGICA =================
    h1("6. Implementación tecnológica"),
    bullet("Lenguaje y Runtime", "JavaScript sobre Node.js v24.14.0."),
    bullet("Framework y librerías", "Express v5.3.0, @supabase/supabase-js v2.119.2, swagger-ui-express v5.0.1, cors v2.8.6, dotenv v18.0.10."),
    bullet("Estructura de carpetas", "api/index.js (punto de entrada serverless para Vercel con las 4 APIs), server.js (servidor local), swagger.json (contrato OpenAPI), supabase_schema.sql (DDL y datos semilla), vercel.json (enrutamiento), Entrega_APIs_Topicos_SENTIR/ (paquete de integración)."),
    bullet("Despliegue y repositorio", "Desplegado en producción en Vercel (https://sentir-soa.vercel.app) conectado a Supabase (https://aweyiieepffqodprekfe.supabase.co) mediante variables de entorno seguras. Repositorio GitHub: https://github.com/XxJavier-SernaxX/sentir-backend-soa"),

    // ================= 7. PRUEBAS Y VALIDACIÓN =================
    h1("7. Pruebas y validación"),
    p("Se ejecutaron pruebas funcionales reales contra el despliegue en producción (https://sentir-soa.vercel.app) conectado a Supabase PostgreSQL, validando el ciclo CRUD completo y el manejo de errores:"),
    styledTable(
      ["Caso de prueba", "Método y Endpoint", "Resultado HTTP", "Evidencia observada"],
      [
        ["Listar solicitudes desde Supabase", "GET /api/v1/solicitudes", "200 OK", "ok: true, fuenteDatos: 'Supabase PostgreSQL (Vercel Cloud)', total: 4."],
        ["Crear solicitud temporal", "POST /api/v1/solicitudes (id: SOL-999)", "201 Created", "ok: true, data.id: 'SOL-999' persistido en BD."],
        ["Actualizar prioridad", "PATCH /api/v1/solicitudes/SOL-999/prioridad", "200 OK", "ok: true, data.prioridad actualizada a 'CRITICA'."],
        ["Eliminar solicitud temporal", "DELETE /api/v1/solicitudes/SOL-999", "200 OK", "ok: true, mensaje: 'Solicitud SOL-999 eliminada correctamente'."],
        ["Consultar afectados", "GET /api/v1/solicitudes/SOL-104/afectados", "200 OK", "ok: true, total: 3 personas vinculadas a SOL-104."],
        ["Consultar ruta Google Maps", "GET /api/v1/geo/ruta-google-maps/SOL-104", "200 OK", "ok: true, distancia: '2.4 km', polylinePuntos y googleMapsIntentUri."],
        ["Validación recurso inexistente", "GET /api/v1/solicitudes/SOL-NO-EXISTE", "404 Not Found", "ok: false, mensaje: 'Solicitud SOL-NO-EXISTE no encontrada'."]
      ]
    ),
    ...embedImageIfExists("evidencia_swagger_ui.png", 580, 435, "Figura 3. Interfaz Swagger UI activa en producción (https://sentir-soa.vercel.app/api-docs)."),

    // ================= 8. INTEGRACIÓN CON TÓPICOS =================
    h1("8. Integración con la aplicación móvil (Tópicos)"),
    p("Se inspeccionaron la Ficha de Articulación (EQUIPO1.pdf) y el compilado Android (Sentir.apk, paquete com.sudo.sentir) para alinear los modelos de datos de Kotlin/Jetpack Compose con las 4 APIs de SOA:"),
    styledTable(
      ["Pantalla móvil (Sentir.apk)", "Servicio / Endpoint SOA asignado", "Estado de integración"],
      [
        ["SolicitudesScreenKt (Listado y prioridades)", "GET /api/v1/solicitudes y PATCH .../prioridad", "API implementada y probada; pendiente consumo final en APK."],
        ["Mapa Operativo (Zonas y puntos)", "GET /api/v1/geo/zonas-riesgo y /puntos-atencion", "API implementada y probada; pendiente consumo final en APK."],
        ["DetalleSolicitudScreenKt", "GET /api/v1/solicitudes/{id}", "API implementada y probada; pendiente consumo final en APK."],
        ["Ruta y Navegación GPS", "GET /api/v1/geo/ruta-google-maps/{idSolicitud} y PATCH .../estado", "API implementada; pendiente consumo final en APK."],
        ["PersonasScreenKt (Triaje)", "GET /api/v1/solicitudes/{id}/afectados y PUT /afectados/{id}/estado", "API implementada y probada; pendiente consumo final en APK."],
        ["CierreScreenKt (Resumen)", "POST /api/v1/solicitudes/{id}/cierre", "API implementada; pendiente consumo final en APK."]
      ]
    ),
    p([
      new TextRun({ text: "Paquete de integración entregado: ", bold: true, color: BLACK }),
      new TextRun({ text: "Se generó SENTIR_APIs_Topicos.rar con README.md, swagger.json y el cliente Retrofit SentirApiService.kt listo para conectar en Android Studio.", color: BLACK })
    ]),
    callout(
      "Transparencia sobre funcionalidades simuladas o pendientes",
      "1) La ruta devuelta por /api/v1/geo/ruta-google-maps/{idSolicitud} utiliza coordenadas reales almacenadas de origen/destino junto con polilínea, pasos y métricas de ejemplo en servidor más la URI oficial de navegación de Google Maps, sin consumir una API Key paga de Google Directions desde el backend. 2) El endpoint POST /cierre registra actualmente un valor demostrativo de 18 minutos en tiempo_respuesta_minutos. 3) La APK inspeccionada (Sentir.apk) operaba con datos locales; la conexión remota vía Retrofit queda lista para su ensamblaje final con Tópicos."
    ),

    // ================= 9. RESULTADOS Y CONCLUSIONES =================
    h1("9. Resultados y conclusiones"),
    bullet("Resultados alcanzados", "Se construyeron y desplegaron 4 servicios SOA funcionales con 13 operaciones HTTP (GET, POST, PUT, PATCH, DELETE), persistencia en Supabase PostgreSQL, documentación Swagger/OpenAPI y cliente Retrofit para Android."),
    bullet("Dificultades y soluciones", "1) Incompatibilidad potencial de nombres entre Kotlin y JSON: se resolvió enviando campos normalizados en el mapeador. 2) Suspensión por inactividad o cuota en plan gratuito de Supabase (error ENOTFOUND): se implementó respaldo automático en memoria en api/index.js para evitar caídas en producción. 3) Carga de archivos estáticos de Swagger UI en Vercel serverless: se resolvió cargando CSS/JS desde CDN."),
    bullet("Conclusiones", "La separación en servicios de entidad, tarea y utilidad permitió desacoplar completamente la interfaz móvil de la lógica y base de datos, cumpliendo con los principios de reutilización y contratos estandarizados de SOA."),

    // ================= 10. REFERENCIAS Y ANEXOS =================
    h1("10. Referencias y anexos"),
    bullet("Despliegue APIs (Vercel)", "https://sentir-soa.vercel.app"),
    bullet("Documentación Swagger UI", "https://sentir-soa.vercel.app/api-docs"),
    bullet("Contrato OpenAPI JSON", "https://sentir-soa.vercel.app/api-docs.json"),
    bullet("Base de datos en nube", "Supabase PostgreSQL (https://aweyiieepffqodprekfe.supabase.co)"),
    bullet("Repositorio GitHub", "https://github.com/XxJavier-SernaxX/sentir-backend-soa"),
    bullet("Paquete para Tópicos", "Archivo SENTIR_APIs_Topicos.rar (incluye README.md, swagger.json y SentirApiService.kt)")
  ];

  const doc = new Document({
    styles: {
      default: { document: { run: { font: "Calibri", size: 21, color: BLACK } } },
      heading1: { run: { font: "Calibri", size: 28, bold: true, color: BLACK } },
      heading2: { run: { font: "Calibri", size: 23, bold: true, color: BLACK } },
      heading3: { run: { font: "Calibri", size: 21, bold: true, color: BLACK } }
    },
    sections: [{
      properties: { page: { margin: { top: 1150, bottom: 1150, left: 1200, right: 1200 } } },
      children
    }]
  });

  const buffer = await Packer.toBuffer(doc);
  const outDocx = path.join(__dirname, "Documento_Tecnico_Final_SENTIR_SOA.docx");
  fs.writeFileSync(outDocx, buffer);
  console.log("DOCX generado:", outDocx);
}

generate().catch(err => {
  console.error(err);
  process.exit(1);
});
