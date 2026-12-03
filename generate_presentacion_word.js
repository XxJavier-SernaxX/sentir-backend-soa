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
  ShadingType
} = require('docx');

// Colors
const PRIMARY = "1B365D"; // Navy Blue
const SECONDARY = "2B6CB0"; // Accent Blue
const DARK_NEUTRAL = "2D3748"; // Text Dark Gray
const LIGHT_BG = "F7FAFC";
const BORDER_COLOR = "CBD5E0";

function createHeader(text, level) {
  return new Paragraph({
    text: text,
    heading: level,
    spacing: { before: 260, after: 120 }
  });
}

function createParagraph(runs, options = {}) {
  const children = Array.isArray(runs) ? runs : [new TextRun(runs)];
  return new Paragraph({
    children: children,
    spacing: { before: 80, after: 80, line: 260 },
    ...options
  });
}

function createBullet(title, description) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 60, after: 60 },
    children: [
      new TextRun({ text: title + ": ", bold: true, color: SECONDARY }),
      new TextRun({ text: description, color: DARK_NEUTRAL })
    ]
  });
}

function createCallout(title, text) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      left: { style: BorderStyle.SINGLE, size: 24, color: SECONDARY }
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: "EDF2F7", type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 160, right: 160 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: title, bold: true, color: PRIMARY, size: 22 })
                ],
                spacing: { after: 60 }
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: text, italics: true, color: DARK_NEUTRAL, size: 20 })
                ]
              })
            ]
          })
        ]
      })
    ]
  });
}

function createStyledTable(headers, rowsData) {
  const headerRow = new TableRow({
    children: headers.map(h => new TableCell({
      shading: { fill: PRIMARY, type: ShadingType.CLEAR },
      margins: { top: 120, bottom: 120, left: 120, right: 120 },
      children: [
        new Paragraph({
          children: [new TextRun({ text: h, bold: true, color: "FFFFFF", size: 20 })],
          alignment: AlignmentType.CENTER
        })
      ]
    }))
  });

  const tableRows = rowsData.map((row, idx) => {
    const isEven = idx % 2 === 0;
    return new TableRow({
      children: row.map((cellText, cellIdx) => new TableCell({
        shading: { fill: isEven ? "FFFFFF" : LIGHT_BG, type: ShadingType.CLEAR },
        margins: { top: 100, bottom: 100, left: 120, right: 120 },
        children: [
          new Paragraph({
            children: [new TextRun({ text: cellText, size: 19, color: DARK_NEUTRAL })]
          })
        ]
      }))
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: BORDER_COLOR },
      insideVertical: { style: BorderStyle.SINGLE, size: 2, color: BORDER_COLOR }
    },
    rows: [headerRow, ...tableRows]
  });
}

async function generate() {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Calibri", size: 22, color: DARK_NEUTRAL }
        }
      },
      heading1: {
        run: { font: "Calibri", size: 30, bold: true, color: PRIMARY }
      },
      heading2: {
        run: { font: "Calibri", size: 24, bold: true, color: SECONDARY }
      },
      heading3: {
        run: { font: "Calibri", size: 21, bold: true, color: PRIMARY }
      }
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 }
          }
        },
        children: [
          // PORTADA / TÍTULO
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: "MAPA DE SERVICIOS Y ESPECIFICACIÓN DE LAS 4 APIS (SOA)",
                bold: true,
                size: 34,
                color: PRIMARY
              })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 150 },
            children: [
              new TextRun({
                text: "Ecosistema SENTIR / SGE Móvil - Integración Móvil (Tópicos) & Backend (SOA)",
                italics: true,
                size: 22,
                color: SECONDARY
              })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 300 },
            children: [
              new TextRun({
                text: "Documento Oficial de Entrega y Sustentación",
                bold: true,
                size: 20,
                color: DARK_NEUTRAL
              })
            ]
          }),

          createCallout(
            "Acuerdo de Integración Definitivo",
            "Se ha acordado formalmente trabajar con las 4 APIs diseñadas por el equipo de SOA para alimentar al 100% la aplicación móvil del Equipo 1 (Tópicos). Para asegurar que el equipo móvil pueda consumir los servicios de forma remota (sin depender de localhost), la solución se complementa con persistencia en la nube vía Supabase (PostgreSQL) y despliegue público vía Render/Ngrok."
          ),

          new Paragraph({ spacing: { after: 150 } }),

          // SECCIÓN 1: MAPA DE SERVICIOS
          createHeader("1. Mapa de Servicios (Arquitectura SOA)", HeadingLevel.HEADING_1),
          createParagraph(
            "Bajo los principios de Arquitectura Orientada a Servicios, el sistema se organiza en capas jerárquicas que desacoplan la presentación móvil de la lógica y los datos:"
          ),

          createStyledTable(
            ["Capa Arquitectónica", "Componente", "Responsabilidad"],
            [
              [
                "Capa de Consumo (Frontend)",
                "App Móvil Android (Tópicos - Equipo 1)\nPaquete: com.sudo.sentir",
                "Interfaz de usuario en Jetpack Compose utilizada por los rescatistas en terreno para consultar emergencias, reportar heridos y visualizar rutas."
              ],
              [
                "Capa de Exposición (API Gateway)",
                "Swagger UI & Endpoints REST\nFormato JSON / OpenAPI 3.0",
                "Punto de entrada seguro, documentado e interactivo que expone las rutas REST bajo contrato para el consumo de Retrofit/Android."
              ],
              [
                "Capa de Servicios de Negocio (SOA)",
                "1. SolicitudService (Entidad)\n2. AfectadosService (Entidad)\n3. AtencionEmergenciaService (Tarea)\n4. GeoRutasService (Integración)",
                "Los 4 servicios desacoplados que ejecutan la lógica de negocio, validan transiciones de estado, calculan prioridades y orquestan la información."
              ],
              [
                "Capa de Persistencia y Nube",
                "Supabase PostgreSQL (Cloud)\n+ Google Maps Directions API",
                "Base de datos relacional alojada en la nube accesible desde cualquier lugar y servicios satelitales de cartografía y ruteo."
              ]
            ]
          ),

          new Paragraph({ spacing: { after: 150 } }),

          // SECCIÓN 2: LAS 4 APIS EN DETALLE
          createHeader("2. Especificación Oficial de las 4 APIs", HeadingLevel.HEADING_1),

          // API 1
          createHeader("API 1: Servicio de Gestión de Solicitudes y Priorización (SolicitudService)", HeadingLevel.HEADING_2),
          createParagraph([
            new TextRun({ text: "• Tipo de Servicio: ", bold: true }),
            new TextRun("Servicio de Entidad (Entity Service).")
          ]),
          createParagraph([
            new TextRun({ text: "• Pantallas que alimenta: ", bold: true }),
            new TextRun("Pantalla 1 (Listado y Badges de Prioridad) y Pantalla 3 (Detalle Completo de Solicitud).")
          ]),
          createParagraph([
            new TextRun({ text: "• Descripción de lo que hace: ", bold: true }),
            new TextRun("Administra el ciclo de vida de las emergencias que llegan al sistema. Clasifica las alertas según su severidad en Crítica, Alta o Media, y calcula de antemano los contadores numéricos para que el celular no consuma batería sumando registros. Permite consultar el detalle completo con la descripción técnica y la dirección del incidente.")
          ]),
          createParagraph([
            new TextRun({ text: "• Endpoints principales: ", bold: true }),
            new TextRun("\n  - GET /api/v1/solicitudes (Lista de incidentes con filtros ?estado= y ?prioridad=)\n  - GET /api/v1/solicitudes/resumen-prioridades (Contadores rápidos: 4 críticas, 9 altas, 15 medias)\n  - GET /api/v1/solicitudes/{id} (Ficha detallada del incidente por código, ej: SOL-104)\n  - PATCH /api/v1/solicitudes/{id}/prioridad (Reclasificación manual de urgencia)")
          ]),

          // API 2
          createHeader("API 2: Servicio de Afectados y Triaje de Campo (AfectadosService)", HeadingLevel.HEADING_2),
          createParagraph([
            new TextRun({ text: "• Tipo de Servicio: ", bold: true }),
            new TextRun("Servicio de Entidad (Entity Service).")
          ]),
          createParagraph([
            new TextRun({ text: "• Pantalla que alimenta: ", bold: true }),
            new TextRun("Pantalla 5 (Registro y Triaje de Afectados).")
          ]),
          createParagraph([
            new TextRun({ text: "• Descripción de lo que hace: ", bold: true }),
            new TextRun("Funciona como la libreta médica y de asistencia en campo. Permite asociar y listar las personas que se encuentran en el sitio del incidente (Persona #1, Persona #2). Recibe y almacena de forma inmediata las actualizaciones de estado médico (Herida, Estable, Evacuada, Atendida) junto con las observaciones técnicas del rescatista (ej: 'Paciente estable con laceración en brazo derecho. Se inmoviliza'), confirmando la persistencia con código HTTP 200 OK.")
          ]),
          createParagraph([
            new TextRun({ text: "• Endpoints principales: ", bold: true }),
            new TextRun("\n  - GET /api/v1/solicitudes/{id}/afectados (Lista de personas asociadas a la emergencia)\n  - PUT /api/v1/afectados/{id}/estado (Actualización atómica de triaje y notas médicas)")
          ]),

          // API 3
          createHeader("API 3: Servicio de Atención, Proceso y Cierre (AtencionEmergenciaService)", HeadingLevel.HEADING_2),
          createParagraph([
            new TextRun({ text: "• Tipo de Servicio: ", bold: true }),
            new TextRun("Servicio de Tarea / Proceso (Task & Process Service).")
          ]),
          createParagraph([
            new TextRun({ text: "• Pantallas que alimenta: ", bold: true }),
            new TextRun("Pantalla 4 (Botón 'Arribo al Lugar') y Pantalla 6 (Resumen de Cierre e Historial).")
          ]),
          createParagraph([
            new TextRun({ text: "• Descripción de lo que hace: ", bold: true }),
            new TextRun("Es el servicio que orquesta la lógica del rescate y las reglas de negocio. Registra la cronología operativa: marca el momento en que la unidad llega al sitio ('En Proceso') y el momento en que finaliza la labor. Al ejecutar el cierre, verifica que no queden víctimas sin atender, computa automáticamente el tiempo total de respuesta (ej: '18 Minutos'), cambia el estado final de la solicitud a 'ATENDIDA' y genera el acta de consolidación para la app móvil.")
          ]),
          createParagraph([
            new TextRun({ text: "• Endpoints principales: ", bold: true }),
            new TextRun("\n  - POST /api/v1/solicitudes/{id}/cierre (Cierre oficial de la atención y cómputo de métricas)")
          ]),

          // API 4
          createHeader("API 4: Servicio Geográfico y Rutas con Google Maps (GeoRutasService)", HeadingLevel.HEADING_2),
          createParagraph([
            new TextRun({ text: "• Tipo de Servicio: ", bold: true }),
            new TextRun("Servicio de Utilidad e Integración Externa.")
          ]),
          createParagraph([
            new TextRun({ text: "• Pantallas que alimenta: ", bold: true }),
            new TextRun("Pantalla 2 (Mapa Operativo y Zonas de Riesgo) y Pantalla 4 (Navegación GPS).")
          ]),
          createParagraph([
            new TextRun({ text: "• Descripción de lo que hace: ", bold: true }),
            new TextRun("Centraliza la inteligencia espacial de la emergencia. Suministra los vértices de polígonos perimetrales para dibujar las zonas rojas de peligro (inundaciones, colapsos) y los marcadores de puestos médicos cercanos. Además, calcula y provee la ruta completa de Google Maps: distancia exacta (2.4 km), tiempo de recorrido (6 min), hora de llegada (09:50), indicaciones de giro paso a paso, arreglo de puntos de polilínea para pintar la línea azul en Android y el Intent nativo para abrir Google Maps en navegación por voz.")
          ]),
          createParagraph([
            new TextRun({ text: "• Endpoints principales: ", bold: true }),
            new TextRun("\n  - GET /api/v1/geo/zonas-riesgo (Polígonos de peligro en formato Google Maps)\n  - GET /api/v1/geo/puntos-atencion (Ubicación de puestos de socorro y albergues)\n  - GET /api/v1/geo/ruta-google-maps/{idSolicitud} (Ruta, polilínea y navegación asistida)")
          ]),

          new Paragraph({ spacing: { after: 150 } }),

          // SECCIÓN 3: TABLA RESUMEN DE LAS 4 APIS
          createHeader("3. Matriz Comparativa de las 4 APIs", HeadingLevel.HEADING_1),
          createStyledTable(
            ["API / Servicio SOA", "Tipo SOA", "Pantalla Móvil", "Función Clave en el Sistema"],
            [
              [
                "1. SolicitudService",
                "Entidad",
                "Pantallas 1 y 3",
                "Gestión de emergencias, priorización crítica/alta/media y contadores."
              ],
              [
                "2. AfectadosService",
                "Entidad",
                "Pantalla 5",
                "Triaje clínico de víctimas y registro de estado (Herida, Atendida, etc.)."
              ],
              [
                "3. AtencionEmergenciaService",
                "Tarea / Proceso",
                "Pantallas 4 y 6",
                "Orquestación operativa, validación de cierre y cálculo del tiempo (18 min)."
              ],
              [
                "4. GeoRutasService",
                "Integración / Utilidad",
                "Pantallas 2 y 4",
                "Zonas de riesgo y ruta de navegación oficial compatible con Google Maps."
              ]
            ]
          ),

          new Paragraph({ spacing: { after: 150 } }),

          // SECCIÓN 4: DESPLIEGUE PÚBLICO (NO LOCAL)
          createHeader("4. Despliegue en la Nube: Disponibilidad Pública para el Equipo Móvil", HeadingLevel.HEADING_1),
          createParagraph(
            "Para cumplir con el requerimiento de que el equipo de Android pueda consumir las APIs desde cualquier lugar y en sus dispositivos físicos o emuladores sin estar limitados a localhost, se establecen las siguientes dos vías operativas:"
          ),

          createBullet(
            "Vía 1: Persistencia en la Nube con Supabase (Activa)",
            "La base de datos PostgreSQL ya se encuentra estructurada mediante el archivo supabase_schema.sql. Al desplegarse en Supabase, los datos quedan alojados en un servidor cloud permanente y de alta disponibilidad."
          ),
          createBullet(
            "Vía 2: Publicación en Vercel Cloud (Enlace Oficial Activo 24/7)",
            "El servidor puede publicarse en internet con una URL pública segura (HTTPS). Esto permite que el equipo de Android configure en Retrofit una URL como https://sentir-soa.vercel.app o https://sentir-soa.vercel.app/api-docs, permitiendo pruebas en vivo desde celulares reales conectados a datos móviles 4G/LTE."
          ),

          new Paragraph({ spacing: { after: 150 } }),

          // SECCIÓN 5: CONCLUSIÓN
          createHeader("5. Conclusión para la Sustentación", HeadingLevel.HEADING_1),
          createParagraph(
            "La arquitectura propuesta de 4 APIs cumple con rigurosidad académica los postulados de SOA: autonomía de servicios, bajo acoplamiento, alta reutilización y contratos estandarizados. Con esta estructura, el equipo móvil de Tópicos tiene resueltas todas sus necesidades de datos, navegación y triaje, garantizando una entrega coordinada y exitosa del proyecto final."
          )
        ]
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  const outputPath = path.join("c:\\Users\\User\\Desktop\\EXAMEN FINAL DE SOA", "Mapa_de_Servicios_4_APIs_SOA.docx");
  fs.writeFileSync(outputPath, buffer);
  console.log("Documento oficial generado exitosamente en:", outputPath);
}

generate().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
