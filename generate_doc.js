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
                text: "ANÁLISIS DE REQUERIMIENTOS Y CANDIDATOS A SERVICIOS (SOA)",
                bold: true,
                size: 34,
                color: PRIMARY
              })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 200 },
            children: [
              new TextRun({
                text: "Basado exactamente en las 3 funcionalidades del Equipo 1 (Tópicos - SENTIR)",
                italics: true,
                size: 22,
                color: SECONDARY
              })
            ]
          }),

          createCallout(
            "Enfoque Directo y Alineado",
            "En su ficha oficial de articulación, el equipo móvil definió con precisión 3 funcionalidades prioritarias: 1) Gestión y priorización de solicitudes, 2) Consulta y actualización de personas afectadas (detalle y atención), y 3) Mapa operativo y consulta de rutas. El presente documento mapea cómo el Backend de SOA resolverá exactamente esas 3 necesidades sin sobrecargar la arquitectura."
          ),

          new Paragraph({ spacing: { after: 150 } }),

          // SECCIÓN 1
          createHeader("1. Las 3 Funcionalidades del Equipo Móvil", HeadingLevel.HEADING_1),
          createParagraph(
            "De acuerdo con la sección 3 del documento de Tópicos ('Funcionalidades prioritarias'), los requerimientos se agrupan en tres ejes claros:"
          ),

          createBullet(
            "1. Gestión y priorización de solicitudes",
            "Permite al rescatista visualizar en el celular la lista de emergencias pendientes, ver su información básica (código, dirección, personas afectadas) y clasificarlas según su nivel de urgencia: Crítica, Alta o Media."
          ),
          createBullet(
            "2. Consulta y actualización de personas afectadas",
            "Permite acceder al detalle de cada emergencia, consultar la lista de personas y actualizar el estado de las personas atendidas usando estados como: Herida, Estable, Evacuada o Atendida, junto con observaciones técnicas."
          ),
          createBullet(
            "3. Mapa operativo de emergencias y rutas",
            "Permite visualizar la ubicación espacial de las solicitudes y personas, identificar zonas de riesgo (inundación/derrumbe) y puntos de atención médica, además de consultar la ruta de navegación para llegar."
          ),

          // SECCIÓN 2
          createHeader("2. Los 3 Candidatos a Servicios de Backend (SOA)", HeadingLevel.HEADING_1),
          createParagraph(
            "Para responder directamente a esas 3 funcionalidades sin inventar complejidades innecesarias, en SOA planteamos 3 servicios bien delimitados:"
          ),

          createStyledTable(
            ["Funcionalidad Móvil (Tópicos)", "¿Qué pide la App Móvil?", "Servicio Backend de SOA", "Lo que hace el Servicio"],
            [
              [
                "1. Gestión y Priorización de Solicitudes",
                "Ver la lista de emergencias pendientes y clasificarlas por prioridad (Crítica, Alta, Media).",
                "Servicio de Solicitudes (SolicitudService)",
                "• Consulta y lista las emergencias activas.\n• Agrupa y entrega el contador de prioridades (ej. 4 críticas, 9 altas, 15 medias).\n• Permite cambiar o recalcular la prioridad según el tipo de incidente."
              ],
              [
                "2. Consulta y Actualización de Afectados",
                "Ver el detalle de la solicitud, revisar las personas y marcar si están heridas, estables, evacuadas o atendidas.",
                "Servicio de Afectados y Atención (AfectadosService)",
                "• Entrega el detalle completo del incidente y las personas asociadas.\n• Recibe y guarda el cambio de estado de cada persona (triaje).\n• Registra las notas médicas y confirma el guardado (HTTP 200 OK)."
              ],
              [
                "3. Mapa Operativo y Rutas",
                "Ver en el mapa las zonas de riesgo, puntos médicos y saber cómo llegar al lugar de emergencia.",
                "Servicio de Mapa y Rutas con Google Maps (GeoService)",
                "• Entrega las coordenadas exactas de la emergencia (latitud, longitud).\n• Entrega los polígonos de zonas de riesgo y puestos de auxilio.\n• INTEGRACIÓN GOOGLE MAPS: El backend calcula y entrega la ruta completa (distancia 2.4 km, duración 6 min, pasos de navegación, polilínea y link de navegación de Google Maps)."
              ]
            ]
          ),

          // SECCIÓN 3
          createHeader("3. Análisis Teórico de Cada Servicio", HeadingLevel.HEADING_1),

          createHeader("A. Servicio 1: Gestión de Solicitudes", HeadingLevel.HEADING_2),
          createParagraph(
            "Este servicio es el punto de entrada de la aplicación móvil. Su objetivo es que el rescatista en campo no reciba un listado desordenado, sino un panorama claro. El servicio precalcula los totales para que la app móvil no gaste batería ni procesamiento haciendo cálculos locales. Maneja los estados 'Pendiente', 'En Proceso' y las prioridades 'Crítica', 'Alta' y 'Media'."
          ),

          createHeader("B. Servicio 2: Consulta y Actualización de Afectados", HeadingLevel.HEADING_2),
          createParagraph(
            "Este servicio funciona como la libreta médica y de triaje en campo. Cuando el rescatista toca una solicitud, este servicio le suministra la información ampliada y la lista de víctimas registradas. Cuando el socorrista selecciona una persona y cambia su estado a 'Atendida', 'Evacuada', 'Herida' o 'Estable', el servicio persiste el cambio en la base de datos central de forma segura e inmediata."
          ),

          createHeader("C. Servicio 3: Mapa Operativo y Aclaración de Rutas", HeadingLevel.HEADING_2),
          createParagraph(
            "Este servicio centraliza la información geográfica del desastre. Entrega las coordenadas del incidente y las áreas de peligro (polígonos rojos) para que el mapa las dibuje."
          ),
          createCallout(
            "Aclaración Arquitectónica sobre las Rutas (Pregunta 6 de Tópicos)",
            "En la ficha técnica ellos preguntaron qué servicio calcularía la ruta, distancia y tiempo. La definición técnica de SOA es: El backend entrega las coordenadas exactas de origen y destino. La aplicación móvil utiliza el SDK nativo de mapas del celular (Google Maps / OpenStreetMap) para trazar la línea azul, calcular los minutos y dar las instrucciones de giro. Un backend SOA no debe hacer navegación GPS en tiempo real."
          ),

          // SECCIÓN 4
          createHeader("4. El Flujo de Trabajo Completo (Paso a Paso)", HeadingLevel.HEADING_1),
          createParagraph("El ciclo de vida operativo entre la aplicación móvil y el backend se resume en 4 pasos:"),
          createParagraph("1. Inicio: El rescatista abre la app y el Servicio de Solicitudes le muestra las emergencias pendientes ordenadas por urgencia."),
          createParagraph("2. Ubicación: El rescatista selecciona una emergencia; el Servicio Geográfico le da la ubicación y las zonas de riesgo para que el mapa del celular lo guíe."),
          createParagraph("3. Triaje y Atención: Al llegar, el Servicio de Afectados le muestra las personas involucradas y guarda el estado (atendida, herida, evacuada) que el rescatista vaya registrando."),
          createParagraph("4. Cierre: Una vez todas las personas quedan atendidas, el caso se da por concluido en el sistema y se almacena en el historial.")
        ]
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  const outputPath = path.join("c:\\Users\\User\\Desktop\\EXAMEN FINAL DE SOA", "Analisis_Requerimientos_Servicios_SOA.docx");
  fs.writeFileSync(outputPath, buffer);
  console.log("Documento actualizado exitosamente en:", outputPath);
}

generate().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
