require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ==========================================
// CLIENTE SUPABASE (CON FALLBACK LOCAL)
// ==========================================
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
let supabase = null;
let useSupabase = false;

if (supabaseUrl && supabaseKey && supabaseUrl.trim() !== '' && supabaseKey.trim() !== '') {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    useSupabase = true;
    console.log("🟢 CONEXIÓN ESTABLECIDA CON SUPABASE POSTGRESQL");
  } catch (err) {
    console.warn("⚠️ Error inicializando Supabase, usando almacenamiento local:", err.message);
  }
} else {
  console.log("ℹ️ SUPABASE_URL / SUPABASE_KEY no definidos. Ejecutando en Modo Local (En Memoria).");
}

// ==========================================
// BASE DE DATOS LOCAL EN MEMORIA (FALLBACK)
// ==========================================
let solicitudesLocales = [
  {
    id: "SOL-104",
    tipo: "Rescate",
    tipoEmergencia: "Rescate",
    subtipo: "Atrapado en Estructura",
    descripcion: "Extracción de escombros y atención por colapso de pared interna.",
    direccion: "Calle 45 # 12-88",
    sector: "Sector Norte",
    coordenadas: { latitud: 4.6097, longitud: -74.0817 },
    personas: 3,
    cantidadPersonas: 3,
    estado: "PENDIENTE",
    prioridad: "CRITICA",
    fechaRegistro: "2026-11-25T09:15:00Z",
    tiempoRespuestaMinutos: null
  },
  {
    id: "SOL-105",
    tipo: "Médica",
    tipoEmergencia: "Médica",
    subtipo: "Trauma por Caída",
    descripcion: "Persona mayor con traumatismo en extremidad inferior tras caída de altura.",
    direccion: "Av. Central # 89",
    sector: "Sector Centro",
    coordenadas: { latitud: 4.6150, longitud: -74.0750 },
    personas: 1,
    cantidadPersonas: 1,
    estado: "PENDIENTE",
    prioridad: "CRITICA",
    fechaRegistro: "2026-11-25T09:20:00Z",
    tiempoRespuestaMinutos: null
  },
  {
    id: "SOL-102",
    tipo: "Evacuación",
    tipoEmergencia: "Evacuación",
    subtipo: "Riesgo Inminente de Inundación",
    descripcion: "Familia requiere traslado preventivo por desbordamiento de canal.",
    direccion: "Carrera 10 # 34",
    sector: "Sector Norte",
    coordenadas: { latitud: 4.6120, longitud: -74.0850 },
    personas: 5,
    cantidadPersonas: 5,
    estado: "EN_PROCESO",
    prioridad: "ALTA",
    fechaRegistro: "2026-11-25T08:50:00Z",
    tiempoRespuestaMinutos: null
  },
  {
    id: "SOL-099",
    tipo: "Víveres",
    tipoEmergencia: "Víveres",
    subtipo: "Asistencia Humanitaria Básica",
    descripcion: "Entrega de kits de alimentos y agua potable para grupo aislado.",
    direccion: "Diagonal 4 # 12",
    sector: "Sector Sur",
    coordenadas: { latitud: 4.5980, longitud: -74.0900 },
    personas: 2,
    cantidadPersonas: 2,
    estado: "EN_PROCESO",
    prioridad: "MEDIA",
    fechaRegistro: "2026-11-25T08:30:00Z",
    tiempoRespuestaMinutos: null
  }
];

let personasLocales = [
  {
    id: "PER-104-1",
    solicitudId: "SOL-104",
    codigoSolicitud: "SOL-104",
    alias: "Persona #1",
    nombre: "Persona #1",
    genero: "Masculino",
    edadAprox: 35,
    estado: "Herida",
    observacion: "Paciente estable. Presenta laceración leve en brazo derecho. Se inmoviliza.",
    observacionTecnica: "Paciente estable. Presenta laceración leve en brazo derecho. Se inmoviliza.",
    fechaActualizacion: "2026-11-25T09:40:00Z"
  },
  {
    id: "PER-104-2",
    solicitudId: "SOL-104",
    codigoSolicitud: "SOL-104",
    alias: "Persona #2",
    nombre: "Persona #2",
    genero: "Femenino",
    edadAprox: 28,
    estado: "Estable",
    observacion: "Sin lesiones físicas aparentes, crisis de ansiedad controlada.",
    observacionTecnica: "Sin lesiones físicas aparentes, crisis de ansiedad controlada.",
    fechaActualizacion: "2026-11-25T09:42:00Z"
  },
  {
    id: "PER-104-3",
    solicitudId: "SOL-104",
    codigoSolicitud: "SOL-104",
    alias: "Persona #3",
    nombre: "Persona #3",
    genero: "Menor",
    edadAprox: 8,
    estado: "Estable",
    observacion: "Acompañado de adulto, en valoración de signos vitales.",
    observacionTecnica: "Acompañado de adulto, en valoración de signos vitales.",
    fechaActualizacion: "2026-11-25T09:43:00Z"
  },
  {
    id: "PER-105-1",
    solicitudId: "SOL-105",
    codigoSolicitud: "SOL-105",
    alias: "Persona #1",
    nombre: "Persona #1",
    genero: "Femenino",
    edadAprox: 72,
    estado: "Herida",
    observacion: "Posible fractura de cadera, pendiente traslado a ambulancia.",
    observacionTecnica: "Posible fractura de cadera, pendiente traslado a ambulancia.",
    fechaActualizacion: "2026-11-25T09:25:00Z"
  }
];

let zonasRiesgoLocales = [
  {
    id: "ZONA-A",
    nombre: "Zona Afectada A",
    tipoRiesgo: "Inundación y Colapso",
    nivelGravedad: "CRITICA",
    descripcion: "3 Puntos críticos detectados por desbordamiento.",
    poligonoGoogleMaps: [
      { lat: 4.6140, lng: -74.0880 },
      { lat: 4.6135, lng: -74.0790 },
      { lat: 4.6060, lng: -74.0805 },
      { lat: 4.6070, lng: -74.0895 }
    ]
  }
];

let puntosAtencionLocales = [
  {
    id: "PT-01",
    nombre: "Pt. Atención 1 (Puesto Médico Avanzado)",
    tipo: "Puesto Médico",
    distanciaAprox: "500m",
    coordenadas: { lat: 4.6145, lng: -74.0890 }
  },
  {
    id: "PT-02",
    nombre: "Centro de Acopio y Albergue Temporal",
    tipo: "Albergue",
    distanciaAprox: "1.2km",
    coordenadas: { lat: 4.6020, lng: -74.0780 }
  }
];

// Helper para normalizar solicitud (compatible con la APK de Kotlin)
function mapearSolicitud(s) {
  const lat = s.latitud !== undefined ? Number(s.latitud) : s.coordenadas?.latitud;
  const lng = s.longitud !== undefined ? Number(s.longitud) : s.coordenadas?.longitud;
  const cant = s.cantidad_personas !== undefined ? s.cantidad_personas : (s.personas || s.cantidadPersonas || 1);
  const tipo = s.tipo_emergencia || s.tipo || s.tipoEmergencia;

  return {
    id: s.id,
    tipo: tipo,
    tipoEmergencia: tipo,
    subtipo: s.subtipo || "",
    descripcion: s.descripcion || "",
    direccion: s.direccion || "",
    sector: s.sector || "",
    coordenadas: { latitud: lat, longitud: lng },
    personas: cant,
    cantidadPersonas: cant,
    estado: s.estado,
    prioridad: s.prioridad,
    fechaRegistro: s.creado_en || s.fechaRegistro,
    tiempoRespuestaMinutos: s.tiempo_respuesta_minutos || s.tiempoRespuestaMinutos || null
  };
}

// Helper para normalizar persona afectada (compatible con la APK de Kotlin)
function mapearPersona(p) {
  const obs = p.observacion_tecnica || p.observacionTecnica || p.observacion || "";
  const solId = p.solicitud_id || p.solicitudId || p.codigoSolicitud;

  return {
    id: p.id,
    solicitudId: solId,
    codigoSolicitud: solId,
    alias: p.alias || p.nombre || "Afectado",
    nombre: p.alias || p.nombre || "Afectado",
    genero: p.genero || "No especificado",
    edadAprox: p.edad_aprox || p.edadAprox || null,
    estado: p.estado,
    observacion: obs,
    observacionTecnica: obs,
    fechaActualizacion: p.actualizado_en || p.fechaActualizacion
  };
}

// ==========================================
// SERVICIO 1: SOLICITUDES Y PRIORIZACIÓN
// ==========================================

// Resumen de prioridades (Badges superiores)
app.get('/api/v1/solicitudes/resumen-prioridades', async (req, res) => {
  try {
    let lista = [];
    if (useSupabase) {
      const { data, error } = await supabase.from('solicitudes').select('prioridad');
      if (error) throw error;
      lista = data;
    } else {
      lista = solicitudesLocales;
    }

    const resumen = {
      critica: lista.filter(s => s.prioridad === 'CRITICA').length,
      alta: lista.filter(s => s.prioridad === 'ALTA').length,
      media: lista.filter(s => s.prioridad === 'MEDIA').length,
      total: lista.length
    };
    res.json({ ok: true, data: resumen });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Listado de solicitudes con filtros
app.get('/api/v1/solicitudes', async (req, res) => {
  try {
    const { estado, prioridad } = req.query;
    let lista = [];

    if (useSupabase) {
      let query = supabase.from('solicitudes').select('*');
      if (estado) query = query.ilike('estado', estado);
      if (prioridad) query = query.ilike('prioridad', prioridad);
      const { data, error } = await query;
      if (error) throw error;
      lista = data.map(mapearSolicitud);
    } else {
      lista = solicitudesLocales.map(mapearSolicitud);
      if (estado) lista = lista.filter(s => s.estado.toLowerCase() === estado.toLowerCase());
      if (prioridad) lista = lista.filter(s => s.prioridad.toLowerCase() === prioridad.toLowerCase());
    }

    const resumen = {
      critica: lista.filter(s => s.prioridad === 'CRITICA').length,
      alta: lista.filter(s => s.prioridad === 'ALTA').length,
      media: lista.filter(s => s.prioridad === 'MEDIA').length
    };

    res.json({
      ok: true,
      fuenteDatos: useSupabase ? "Supabase PostgreSQL" : "Almacenamiento Local (Memoria)",
      total: lista.length,
      resumenPrioridades: resumen,
      data: lista
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Detalle de solicitud por ID
app.get('/api/v1/solicitudes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let sol = null;

    if (useSupabase) {
      const { data, error } = await supabase.from('solicitudes').select('*').ilike('id', id).single();
      if (error || !data) {
        return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada en Supabase` });
      }
      sol = mapearSolicitud(data);
    } else {
      const local = solicitudesLocales.find(s => s.id.toUpperCase() === id.toUpperCase());
      if (!local) {
        return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
      }
      sol = mapearSolicitud(local);
    }

    res.json({ ok: true, data: sol });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Reclasificar prioridad
app.patch('/api/v1/solicitudes/:id/prioridad', async (req, res) => {
  try {
    const { id } = req.params;
    const { prioridad } = req.body;

    if (!['CRITICA', 'ALTA', 'MEDIA'].includes(prioridad?.toUpperCase())) {
      return res.status(400).json({ ok: false, mensaje: "Prioridad inválida. Opciones: CRITICA, ALTA, MEDIA" });
    }

    const prioVal = prioridad.toUpperCase();

    if (useSupabase) {
      const { data, error } = await supabase
        .from('solicitudes')
        .update({ prioridad: prioVal, actualizado_en: new Date().toISOString() })
        .ilike('id', id)
        .select()
        .single();

      if (error || !data) {
        return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada en Supabase` });
      }
      return res.json({ ok: true, mensaje: `Prioridad actualizada en Supabase a ${prioVal}`, data: mapearSolicitud(data) });
    } else {
      const sol = solicitudesLocales.find(s => s.id.toUpperCase() === id.toUpperCase());
      if (!sol) {
        return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
      }
      sol.prioridad = prioVal;
      return res.json({ ok: true, mensaje: `Prioridad actualizada localmente a ${prioVal}`, data: mapearSolicitud(sol) });
    }
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ==========================================
// SERVICIO 2: AFECTADOS Y TRIAJE
// ==========================================

// Listar personas de una solicitud
app.get('/api/v1/solicitudes/:id/afectados', async (req, res) => {
  try {
    const { id } = req.params;
    let lista = [];

    if (useSupabase) {
      const { data, error } = await supabase.from('personas_afectadas').select('*').ilike('solicitud_id', id);
      if (error) throw error;
      lista = data.map(mapearPersona);
    } else {
      lista = personasLocales.filter(p => p.solicitudId.toUpperCase() === id.toUpperCase()).map(mapearPersona);
    }

    res.json({ ok: true, total: lista.length, data: lista });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Actualizar estado de una persona (triaje)
app.put('/api/v1/afectados/:id/estado', async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, observacionTecnica, observacion } = req.body;
    const nota = observacionTecnica !== undefined ? observacionTecnica : (observacion || "");

    const estadosValidos = ['Herida', 'Estable', 'Evacuada', 'Atendida'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        ok: false,
        mensaje: `Estado inválido. Valores permitidos: ${estadosValidos.join(', ')}`
      });
    }

    if (useSupabase) {
      const { data, error } = await supabase
        .from('personas_afectadas')
        .update({ estado, observacion_tecnica: nota, actualizado_en: new Date().toISOString() })
        .ilike('id', id)
        .select()
        .single();

      if (error || !data) {
        return res.status(404).json({ ok: false, mensaje: `Afectado ${id} no encontrado en Supabase` });
      }

      return res.json({
        ok: true,
        mensaje: "Estado de la persona actualizado exitosamente en Supabase",
        data: mapearPersona(data)
      });
    } else {
      const persona = personasLocales.find(p => p.id.toUpperCase() === id.toUpperCase());
      if (!persona) {
        return res.status(404).json({ ok: false, mensaje: `Afectado ${id} no encontrado` });
      }

      persona.estado = estado;
      persona.observacion = nota;
      persona.observacionTecnica = nota;
      persona.fechaActualizacion = new Date().toISOString();

      return res.json({
        ok: true,
        mensaje: "Estado de la persona actualizado localmente",
        data: mapearPersona(persona)
      });
    }
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Cierre de la solicitud de asistencia
app.post('/api/v1/solicitudes/:id/cierre', async (req, res) => {
  try {
    const { id } = req.params;
    let personas = [];

    if (useSupabase) {
      const { data: sol, error: errSol } = await supabase
        .from('solicitudes')
        .update({ estado: 'ATENDIDA', tiempo_respuesta_minutos: 18, actualizado_en: new Date().toISOString() })
        .ilike('id', id)
        .select()
        .single();

      if (errSol || !sol) {
        return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada en Supabase` });
      }

      const { data: afect } = await supabase.from('personas_afectadas').select('*').ilike('solicitud_id', id);
      personas = (afect || []).map(mapearPersona);
    } else {
      const sol = solicitudesLocales.find(s => s.id.toUpperCase() === id.toUpperCase());
      if (!sol) {
        return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
      }
      sol.estado = "ATENDIDA";
      sol.tiempoRespuestaMinutos = 18;
      personas = personasLocales.filter(p => p.solicitudId.toUpperCase() === id.toUpperCase()).map(mapearPersona);
    }

    res.json({
      ok: true,
      mensaje: `Atención Completada - Solicitud #${id} actualizada con éxito`,
      data: {
        solicitudId: id,
        estadoFinal: "ATENDIDA",
        tiempoTotalRespuesta: "18 Minutos",
        resumenAfectados: personas.map(p => ({
          alias: `${p.alias} (${p.genero})`,
          estadoFinal: p.estado
        }))
      }
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ==========================================
// SERVICIO 3: MAPA Y RUTAS CON GOOGLE MAPS
// ==========================================

// Cálculo de ruta hacia la emergencia con Google Maps
app.get('/api/v1/geo/ruta-google-maps/:idSolicitud', async (req, res) => {
  try {
    const { idSolicitud } = req.params;
    const origenLat = parseFloat(req.query.origenLat) || 4.6050; // Mi Unidad Alfa-1
    const origenLng = parseFloat(req.query.origenLng) || -74.0860;

    let sol = null;
    if (useSupabase) {
      const { data } = await supabase.from('solicitudes').select('*').ilike('id', idSolicitud).single();
      if (data) sol = mapearSolicitud(data);
    } else {
      const local = solicitudesLocales.find(s => s.id.toUpperCase() === idSolicitud.toUpperCase());
      if (local) sol = mapearSolicitud(local);
    }

    if (!sol) {
      return res.status(404).json({ ok: false, mensaje: `Solicitud ${idSolicitud} no encontrada` });
    }

    const destinoLat = sol.coordenadas.latitud;
    const destinoLng = sol.coordenadas.longitud;
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origenLat},${origenLng}&destination=${destinoLat},${destinoLng}&travelmode=driving`;

    const respuestaGoogleMaps = {
      solicitudId: sol.id,
      origen: {
        nombre: "Mi Unidad (Alfa-1)",
        lat: origenLat,
        lng: origenLng
      },
      destino: {
        nombre: `${sol.tipoEmergencia} - ${sol.direccion}`,
        lat: destinoLat,
        lng: destinoLng
      },
      resumenRuta: {
        distancia: "2.4 km",
        duracionMinutos: 6,
        tiempoEstimadoTexto: "6 min",
        horaLlegadaEstimada: "09:50",
        indicacionActual: "En 200m gire a la derecha por Av. Principal"
      },
      polylinePuntos: [
        { lat: origenLat, lng: origenLng },
        { lat: 4.6070, lng: -74.0855 },
        { lat: 4.6070, lng: -74.0820 },
        { lat: destinoLat, lng: destinoLng }
      ],
      pasosNavegacion: [
        {
          instruccion: "Diríjase al norte por Carrera 12 hacia Calle 40",
          distancia: "500 m",
          duracion: "1 min"
        },
        {
          instruccion: "En 200m gire a la derecha por Av. Principal",
          distancia: "1.2 km",
          duracion: "3 min"
        },
        {
          instruccion: "Gire a la izquierda en Calle 45. El destino estará a la derecha.",
          distancia: "700 m",
          duracion: "2 min"
        }
      ],
      googleMapsNavigationUrl: googleMapsUrl,
      googleMapsIntentUri: `google.navigation:q=${destinoLat},${destinoLng}&mode=d`
    };

    res.json({ ok: true, data: respuestaGoogleMaps });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Zonas de riesgo
app.get('/api/v1/geo/zonas-riesgo', async (req, res) => {
  try {
    let lista = [];
    if (useSupabase) {
      const { data, error } = await supabase.from('zonas_riesgo').select('*');
      if (error) throw error;
      lista = data.map(z => ({
        id: z.id,
        nombre: z.nombre,
        tipoRiesgo: z.tipo_riesgo,
        nivelGravedad: z.nivel_gravedad,
        descripcion: z.descripcion,
        poligonoGoogleMaps: z.poligono
      }));
    } else {
      lista = zonasRiesgoLocales;
    }
    res.json({ ok: true, total: lista.length, data: lista });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Puntos de atención médica
app.get('/api/v1/geo/puntos-atencion', async (req, res) => {
  try {
    let lista = [];
    if (useSupabase) {
      const { data, error } = await supabase.from('puntos_atencion').select('*');
      if (error) throw error;
      lista = data.map(p => ({
        id: p.id,
        nombre: p.nombre,
        tipo: p.tipo,
        distanciaAprox: p.distancia_aprox,
        coordenadas: { lat: Number(p.latitud), lng: Number(p.longitud) }
      }));
    } else {
      lista = puntosAtencionLocales;
    }
    res.json({ ok: true, total: lista.length, data: lista });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ==========================================
// SWAGGER UI & DOCUMENTACIÓN
// ==========================================
const swaggerDocument = require('./swagger.json');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/api-docs.json', (req, res) => {
  res.json(swaggerDocument);
});

app.get('/', (req, res) => {
  res.send(`
    <html>
      <head><title>Backend SOA - SENTIR API</title></head>
      <body style="font-family: Arial, sans-serif; padding: 40px; line-height: 1.6;">
        <h1 style="color: #1B365D;">Backend SOA - Ecosistema SENTIR / SGE Móvil</h1>
        <p>Estado de Base de Datos: <strong style="color: ${useSupabase ? '#2E7D32' : '#E65100'};">${useSupabase ? '🟢 Conectado a Supabase PostgreSQL' : '🟠 Modo Local en Memoria (Fallback Activo)'}</strong></p>
        <p>👉 <strong>Acceder a Swagger UI:</strong> <a href="/api-docs">http://localhost:${PORT}/api-docs</a></p>
        <p>👉 <strong>Especificación OpenAPI (JSON):</strong> <a href="/api-docs.json">http://localhost:${PORT}/api-docs.json</a></p>
        <hr/>
        <h3>Para conectar con tu proyecto de Supabase:</h3>
        <ol>
          <li>Crea un proyecto en <a href="https://supabase.com" target="_blank">supabase.com</a>.</li>
          <li>Ejecuta el script SQL incluido: <code>supabase_schema.sql</code> en el SQL Editor de Supabase.</li>
          <li>Copia tu URL y ANON KEY en el archivo <code>.env</code>.</li>
        </ol>
      </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 SERVIDOR SOA INICIADO EN PUERTO ${PORT}`);
  console.log(`🗄️  Base de Datos: ${useSupabase ? '🟢 Supabase PostgreSQL' : '🟠 Local en Memoria'}`);
  console.log(`📖 Documentación Swagger UI: http://localhost:${PORT}/api-docs`);
  console.log(`📄 Especificación JSON:       http://localhost:${PORT}/api-docs.json`);
  console.log(`=================================================`);
});
