require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const { createClient } = require('@supabase/supabase-js');
const { randomUUID } = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

// ==========================================
// CLIENTE SUPABASE + FALLBACK AUTOMÃTICO
// ==========================================
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

// Datos de respaldo en memoria (en caso de que Supabase estÃ© pausado o inaccesible)
let solicitudesFallback = [
  {
    id: "SOL-104",
    tipo_emergencia: "Rescate",
    subtipo: "Atrapado en Estructura",
    descripcion: "ExtracciÃ³n de escombros y atenciÃ³n por colapso de pared interna.",
    direccion: "Calle 45 # 12-88",
    sector: "Sector Norte",
    latitud: 4.6097,
    longitud: -74.0817,
    cantidad_personas: 3,
    estado: "PENDIENTE",
    prioridad: "CRITICA",
    tiempo_respuesta_minutos: null,
    creado_en: "2026-11-25T09:15:00Z"
  },
  {
    id: "SOL-105",
    tipo_emergencia: "MÃ©dica",
    subtipo: "Trauma por CaÃ­da",
    descripcion: "Persona mayor con traumatismo en extremidad inferior tras caÃ­da de altura.",
    direccion: "Av. Central # 89",
    sector: "Sector Centro",
    latitud: 4.6150,
    longitud: -74.0750,
    cantidad_personas: 1,
    estado: "PENDIENTE",
    prioridad: "CRITICA",
    tiempo_respuesta_minutos: null,
    creado_en: "2026-11-25T09:20:00Z"
  },
  {
    id: "SOL-102",
    tipo_emergencia: "EvacuaciÃ³n",
    subtipo: "Riesgo Inminente de InundaciÃ³n",
    descripcion: "Familia requiere traslado preventivo por desbordamiento de canal.",
    direccion: "Carrera 10 # 34",
    sector: "Sector Norte",
    latitud: 4.6120,
    longitud: -74.0850,
    cantidad_personas: 5,
    estado: "EN_PROCESO",
    prioridad: "ALTA",
    tiempo_respuesta_minutos: null,
    creado_en: "2026-11-25T08:50:00Z"
  },
  {
    id: "SOL-099",
    tipo_emergencia: "VÃ­veres",
    subtipo: "Asistencia Humanitaria BÃ¡sica",
    descripcion: "Entrega de kits de alimentos y agua potable para grupo aislado.",
    direccion: "Diagonal 4 # 12",
    sector: "Sector Sur",
    latitud: 4.5980,
    longitud: -74.0900,
    cantidad_personas: 2,
    estado: "EN_PROCESO",
    prioridad: "MEDIA",
    tiempo_respuesta_minutos: null,
    creado_en: "2026-11-25T08:30:00Z"
  }
];

let personasFallback = [
  {
    id: "PER-104-1",
    solicitud_id: "SOL-104",
    alias: "Persona #1",
    genero: "Masculino",
    edad_aprox: 35,
    estado: "Herida",
    observacion_tecnica: "Paciente estable. Presenta laceraciÃ³n leve en brazo derecho. Se inmoviliza.",
    actualizado_en: "2026-11-25T09:40:00Z"
  },
  {
    id: "PER-104-2",
    solicitud_id: "SOL-104",
    alias: "Persona #2",
    genero: "Femenino",
    edad_aprox: 28,
    estado: "Estable",
    observacion_tecnica: "Sin lesiones fÃ­sicas aparentes, crisis de ansiedad controlada.",
    actualizado_en: "2026-11-25T09:42:00Z"
  },
  {
    id: "PER-104-3",
    solicitud_id: "SOL-104",
    alias: "Persona #3",
    genero: "Menor",
    edad_aprox: 8,
    estado: "Estable",
    observacion_tecnica: "AcompaÃ±ado de adulto, en valoraciÃ³n de signos vitales.",
    actualizado_en: "2026-11-25T09:43:00Z"
  },
  {
    id: "PER-105-1",
    solicitud_id: "SOL-105",
    alias: "Persona #1",
    genero: "Femenino",
    edad_aprox: 72,
    estado: "Herida",
    observacion_tecnica: "Posible fractura de cadera, pendiente traslado a ambulancia.",
    actualizado_en: "2026-11-25T09:25:00Z"
  }
];

let zonasFallback = [
  {
    id: "ZONA-A",
    nombre: "Zona Afectada A",
    tipo_riesgo: "InundaciÃ³n y Colapso",
    nivel_gravedad: "CRITICA",
    descripcion: "3 Puntos crÃ­ticos detectados por desbordamiento.",
    poligono: [
      { lat: 4.6140, lng: -74.0880 },
      { lat: 4.6135, lng: -74.0790 },
      { lat: 4.6060, lng: -74.0805 },
      { lat: 4.6070, lng: -74.0895 }
    ]
  }
];

let puntosFallback = [
  {
    id: "PT-01",
    nombre: "Pt. AtenciÃ³n 1 (Puesto MÃ©dico Avanzado)",
    tipo: "Puesto MÃ©dico",
    distancia_aprox: "500m",
    latitud: 4.6145,
    longitud: -74.0890
  },
  {
    id: "PT-02",
    nombre: "Centro de Acopio y Albergue Temporal",
    tipo: "Albergue",
    distancia_aprox: "1.2km",
    latitud: 4.6020,
    longitud: -74.0780
  }
];

function isConnectionError(err) {
  if (!err) return false;
  const msg = (err.message || err.details || String(err)).toLowerCase();
  return msg.includes('fetch failed') || msg.includes('enotfound') || msg.includes('network') || msg.includes('econnrefused');
}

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
// API 1: SOLICITUDES Y PRIORIZACIÃ“N
// ==========================================

app.get('/api/v1/solicitudes/resumen-prioridades', async (req, res) => {
  try {
    let lista = null;
    if (supabase) {
      const { data, error } = await supabase.from('solicitudes').select('prioridad');
      if (!error && data) lista = data;
      else if (error && !isConnectionError(error)) throw error;
    }
    if (!lista) lista = solicitudesFallback;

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

app.get('/api/v1/solicitudes', async (req, res) => {
  try {
    const { estado, prioridad } = req.query;
    let rawList = null;
    let fuente = "Respaldo Cloud en Memoria (Vercel)";

    if (supabase) {
      let query = supabase.from('solicitudes').select('*');
      if (estado) query = query.ilike('estado', estado);
      if (prioridad) query = query.ilike('prioridad', prioridad);
      const { data, error } = await query;
      if (!error && data) {
        rawList = data;
        fuente = "Supabase PostgreSQL (Vercel Cloud)";
      } else if (error && !isConnectionError(error)) {
        throw error;
      }
    }

    if (!rawList) {
      rawList = solicitudesFallback;
      if (estado) rawList = rawList.filter(s => s.estado.toLowerCase() === estado.toLowerCase());
      if (prioridad) rawList = rawList.filter(s => s.prioridad.toLowerCase() === prioridad.toLowerCase());
    }

    const lista = rawList.map(mapearSolicitud);
    const resumen = {
      critica: lista.filter(s => s.prioridad === 'CRITICA').length,
      alta: lista.filter(s => s.prioridad === 'ALTA').length,
      media: lista.filter(s => s.prioridad === 'MEDIA').length
    };

    res.json({
      ok: true,
      fuenteDatos: fuente,
      total: lista.length,
      resumenPrioridades: resumen,
      data: lista
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/solicitudes', async (req, res) => {
  try {
    const { id, tipoEmergencia, tipo, subtipo, descripcion, direccion, sector, latitud, longitud, cantidadPersonas, prioridad } = req.body;
    const tipoFinal = tipoEmergencia || tipo;
    if (!tipoFinal || !direccion || latitud === undefined || longitud === undefined) {
      return res.status(400).json({ ok: false, mensaje: "Campos obligatorios: tipoEmergencia, direccion, latitud, longitud" });
    }

    const nuevoId = id || `SOL-${Math.floor(110 + Math.random() * 880)}`;
    const prioCalculada = (prioridad && ['CRITICA', 'ALTA', 'MEDIA'].includes(prioridad.toUpperCase()))
      ? prioridad.toUpperCase()
      : (tipoFinal.toLowerCase().includes('rescate') || tipoFinal.toLowerCase().includes('mÃ©dica') ? 'CRITICA' : 'ALTA');

    const nuevaRow = {
      id: nuevoId,
      tipo_emergencia: tipoFinal,
      subtipo: subtipo || "",
      descripcion: descripcion || "",
      direccion,
      sector: sector || "Sector General",
      latitud: Number(latitud),
      longitud: Number(longitud),
      cantidad_personas: Number(cantidadPersonas) || 1,
      estado: "PENDIENTE",
      prioridad: prioCalculada,
      creado_en: new Date().toISOString()
    };

    let inserted = null;
    if (supabase) {
      const { data, error } = await supabase.from('solicitudes').insert([nuevaRow]).select().single();
      if (!error && data) inserted = data;
      else if (error && !isConnectionError(error)) {
        return res.status(400).json({ ok: false, error: error.message });
      }
    }

    if (!inserted) {
      solicitudesFallback.unshift(nuevaRow);
      inserted = nuevaRow;
    }

    res.status(201).json({
      ok: true,
      mensaje: `Solicitud ${nuevoId} creada exitosamente`,
      data: mapearSolicitud(inserted)
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/v1/solicitudes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let found = null;
    let checkedDb = false;

    if (supabase) {
      const { data, error } = await supabase.from('solicitudes').select('*').ilike('id', id).single();
      if (!error && data) {
        found = data;
        checkedDb = true;
      } else if (error && !isConnectionError(error)) {
        checkedDb = true;
      }
    }

    if (!found && !checkedDb) {
      found = solicitudesFallback.find(s => s.id.toUpperCase() === id.toUpperCase());
    }

    if (!found) {
      return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
    }
    res.json({ ok: true, data: mapearSolicitud(found) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.patch('/api/v1/solicitudes/:id/prioridad', async (req, res) => {
  try {
    const { id } = req.params;
    const { prioridad } = req.body;
    if (!['CRITICA', 'ALTA', 'MEDIA'].includes(prioridad?.toUpperCase())) {
      return res.status(400).json({ ok: false, mensaje: "Prioridad invÃ¡lida. Debe ser CRITICA, ALTA o MEDIA" });
    }
    const prioVal = prioridad.toUpperCase();
    let updated = null;
    let checkedDb = false;

    if (supabase) {
      const { data, error } = await supabase
        .from('solicitudes')
        .update({ prioridad: prioVal, actualizado_en: new Date().toISOString() })
        .ilike('id', id)
        .select()
        .single();
      if (!error && data) {
        updated = data;
        checkedDb = true;
      } else if (error && !isConnectionError(error)) {
        checkedDb = true;
      }
    }

    if (!updated && !checkedDb) {
      const local = solicitudesFallback.find(s => s.id.toUpperCase() === id.toUpperCase());
      if (local) {
        local.prioridad = prioVal;
        updated = local;
      }
    }

    if (!updated) {
      return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
    }
    res.json({ ok: true, mensaje: `Prioridad actualizada a ${prioVal}`, data: mapearSolicitud(updated) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.delete('/api/v1/solicitudes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let deleted = false;
    let checkedDb = false;

    if (supabase) {
      const { data, error } = await supabase.from('solicitudes').delete().ilike('id', id).select();
      if (!error && data && data.length > 0) {
        deleted = true;
        checkedDb = true;
      } else if (error && !isConnectionError(error)) {
        checkedDb = true;
      }
    }

    if (!deleted && !checkedDb) {
      const idx = solicitudesFallback.findIndex(s => s.id.toUpperCase() === id.toUpperCase());
      if (idx !== -1) {
        solicitudesFallback.splice(idx, 1);
        deleted = true;
      }
    }

    if (!deleted) {
      return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
    }
    res.json({ ok: true, mensaje: `Solicitud ${id} eliminada correctamente` });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ==========================================
// API 2: AFECTADOS Y TRIAJE
// ==========================================

app.get('/api/v1/solicitudes/:id/afectados', async (req, res) => {
  try {
    const { id } = req.params;
    let lista = null;

    if (supabase) {
      const { data, error } = await supabase.from('personas_afectadas').select('*').ilike('solicitud_id', id);
      if (!error && data) lista = data;
      else if (error && !isConnectionError(error)) throw error;
    }
    if (!lista) {
      lista = personasFallback.filter(p => p.solicitud_id.toUpperCase() === id.toUpperCase());
    }

    const resLista = lista.map(mapearPersona);
    res.json({ ok: true, total: resLista.length, data: resLista });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/solicitudes/:id/afectados', async (req, res) => {
  try {
    const { id } = req.params;
    const { alias, nombre, genero, edadAprox, estado, observacionTecnica, observacion } = req.body || {};
    const aliasInput = typeof alias === 'string' ? alias : (typeof nombre === 'string' ? nombre : '');
    const aliasFinal = aliasInput.trim();
    const generoFinal = typeof genero === 'string' ? genero.trim() : genero;
    const estadoFinal = estado ?? 'Herida';
    const notaInput = observacionTecnica !== undefined ? observacionTecnica : observacion;

    if (!aliasFinal || aliasFinal.length > 100) {
      return res.status(400).json({ ok: false, mensaje: 'alias es obligatorio y debe tener mÃ¡ximo 100 caracteres' });
    }
    if (genero !== undefined && genero !== null && (typeof generoFinal !== 'string' || generoFinal.length > 50)) {
      return res.status(400).json({ ok: false, mensaje: 'genero debe ser texto de mÃ¡ximo 50 caracteres' });
    }
    if (edadAprox !== undefined && edadAprox !== null &&
        (!Number.isInteger(edadAprox) || edadAprox < 0 || edadAprox > 150)) {
      return res.status(400).json({ ok: false, mensaje: 'edadAprox debe ser un entero entre 0 y 150' });
    }
    if (!['Herida', 'Estable', 'Evacuada', 'Atendida'].includes(estadoFinal)) {
      return res.status(400).json({ ok: false, mensaje: 'estado invÃ¡lido. Valores permitidos: Herida, Estable, Evacuada, Atendida' });
    }
    if (notaInput !== undefined && notaInput !== null && typeof notaInput !== 'string') {
      return res.status(400).json({ ok: false, mensaje: 'observacionTecnica debe ser texto' });
    }

    const nuevoAfectado = {
      id: `PER-${randomUUID().slice(0, 8).toUpperCase()}`,
      solicitud_id: id.toUpperCase(),
      alias: aliasFinal,
      genero: generoFinal || null,
      edad_aprox: edadAprox ?? null,
      estado: estadoFinal,
      observacion_tecnica: typeof notaInput === 'string' ? (notaInput.trim() || null) : null,
      actualizado_en: new Date().toISOString()
    };

    if (supabase) {
      try {
        const { data: solicitud, error: solicitudError } = await supabase
          .from('solicitudes')
          .select('id')
          .ilike('id', id)
          .maybeSingle();
        if (solicitudError) throw solicitudError;
        if (!solicitud) {
          return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
        }
        nuevoAfectado.solicitud_id = solicitud.id;
        const { data, error } = await supabase
          .from('personas_afectadas')
          .insert([nuevoAfectado])
          .select()
          .single();
        if (error) throw error;

        // Sincronizar cantidad_personas usando COUNT(*) (idempotente junto con el trigger de PostgreSQL)
        const { count } = await supabase
          .from('personas_afectadas')
          .select('*', { count: 'exact', head: true })
          .eq('solicitud_id', solicitud.id);
        if (typeof count === 'number') {
          await supabase
            .from('solicitudes')
            .update({ cantidad_personas: count, actualizado_en: new Date().toISOString() })
            .eq('id', solicitud.id);
        }

        return res.status(201).json({
          ok: true,
          mensaje: 'Afectado registrado exitosamente en Supabase',
          cantidadPersonasActualizada: count ?? null,
          data: mapearPersona(data)
        });
      } catch (dbErr) {
        if (!isConnectionError(dbErr)) throw dbErr;
      }
    }

    const localSol = solicitudesFallback.find(s => s.id.toUpperCase() === id.toUpperCase());
    if (!localSol) {
      return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
    }
    nuevoAfectado.solicitud_id = localSol.id;
    personasFallback.push(nuevoAfectado);
    localSol.cantidad_personas = personasFallback.filter(p => p.solicitud_id === localSol.id).length;
    return res.status(201).json({
      ok: true,
      mensaje: 'Afectado registrado exitosamente (respaldo local)',
      cantidadPersonasActualizada: localSol.cantidad_personas,
      data: mapearPersona(nuevoAfectado)
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put('/api/v1/afectados/:id/estado', async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, observacionTecnica, observacion } = req.body;
    const nota = observacionTecnica !== undefined ? observacionTecnica : (observacion || "");
    const estadosValidos = ['Herida', 'Estable', 'Evacuada', 'Atendida'];

    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({ ok: false, mensaje: `Estado invÃ¡lido. Opciones: ${estadosValidos.join(', ')}` });
    }

    let updated = null;
    let checkedDb = false;

    if (supabase) {
      const { data, error } = await supabase
        .from('personas_afectadas')
        .update({ estado, observacion_tecnica: nota, actualizado_en: new Date().toISOString() })
        .ilike('id', id)
        .select()
        .single();
      if (!error && data) {
        updated = data;
        checkedDb = true;
      } else if (error && !isConnectionError(error)) {
        checkedDb = true;
      }
    }

    if (!updated && !checkedDb) {
      const local = personasFallback.find(p => p.id.toUpperCase() === id.toUpperCase());
      if (local) {
        local.estado = estado;
        local.observacion_tecnica = nota;
        local.actualizado_en = new Date().toISOString();
        updated = local;
      }
    }

    if (!updated) {
      return res.status(404).json({ ok: false, mensaje: `Afectado ${id} no encontrado` });
    }

    res.json({ ok: true, mensaje: "Estado actualizado exitosamente", data: mapearPersona(updated) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ==========================================
// API 3: ATENCIÃ“N, PROCESO Y CIERRE
// ==========================================

app.patch('/api/v1/solicitudes/:id/estado', async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    if (!['PENDIENTE', 'EN_PROCESO', 'ATENDIDA'].includes(estado?.toUpperCase())) {
      return res.status(400).json({ ok: false, mensaje: "Estado invÃ¡lido. Opciones: PENDIENTE, EN_PROCESO, ATENDIDA" });
    }
    const estVal = estado.toUpperCase();
    let updated = null;
    let checkedDb = false;

    if (supabase) {
      const { data, error } = await supabase
        .from('solicitudes')
        .update({ estado: estVal, actualizado_en: new Date().toISOString() })
        .ilike('id', id)
        .select()
        .single();
      if (!error && data) {
        updated = data;
        checkedDb = true;
      } else if (error && !isConnectionError(error)) {
        checkedDb = true;
      }
    }

    if (!updated && !checkedDb) {
      const local = solicitudesFallback.find(s => s.id.toUpperCase() === id.toUpperCase());
      if (local) {
        local.estado = estVal;
        updated = local;
      }
    }

    if (!updated) {
      return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
    }
    res.json({ ok: true, mensaje: `Estado operativo actualizado a ${estVal}`, data: mapearSolicitud(updated) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/solicitudes/:id/cierre', async (req, res) => {
  try {
    const { id } = req.params;
    let solUpdated = null;
    let personas = [];
    let checkedDb = false;

    if (supabase) {
      const { data: sol, error: errSol } = await supabase
        .from('solicitudes')
        .update({ estado: 'ATENDIDA', tiempo_respuesta_minutos: 18, actualizado_en: new Date().toISOString() })
        .ilike('id', id)
        .select()
        .single();
      if (!errSol && sol) {
        solUpdated = sol;
        checkedDb = true;
        const { data: afect } = await supabase.from('personas_afectadas').select('*').ilike('solicitud_id', id);
        personas = (afect || []).map(mapearPersona);
      } else if (errSol && !isConnectionError(errSol)) {
        checkedDb = true;
      }
    }

    if (!solUpdated && !checkedDb) {
      const local = solicitudesFallback.find(s => s.id.toUpperCase() === id.toUpperCase());
      if (local) {
        local.estado = 'ATENDIDA';
        local.tiempo_respuesta_minutos = 18;
        solUpdated = local;
        personas = personasFallback.filter(p => p.solicitud_id.toUpperCase() === id.toUpperCase()).map(mapearPersona);
      }
    }

    if (!solUpdated) {
      return res.status(404).json({ ok: false, mensaje: `Solicitud ${id} no encontrada` });
    }

    res.json({
      ok: true,
      mensaje: `AtenciÃ³n Completada - Solicitud #${id} actualizada con Ã©xito`,
      data: {
        solicitudId: solUpdated.id,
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
// API 4: MAPA Y GOOGLE MAPS
// ==========================================

app.get('/api/v1/geo/ruta-google-maps/:idSolicitud', async (req, res) => {
  try {
    const { idSolicitud } = req.params;
    const origenLat = parseFloat(req.query.origenLat) || 4.6050;
    const origenLng = parseFloat(req.query.origenLng) || -74.0860;

    let solRaw = null;
    let checkedDb = false;

    if (supabase) {
      const { data, error } = await supabase.from('solicitudes').select('*').ilike('id', idSolicitud).single();
      if (!error && data) {
        solRaw = data;
        checkedDb = true;
      } else if (error && !isConnectionError(error)) {
        checkedDb = true;
      }
    }

    if (!solRaw && !checkedDb) {
      solRaw = solicitudesFallback.find(s => s.id.toUpperCase() === idSolicitud.toUpperCase());
    }

    if (!solRaw) {
      return res.status(404).json({ ok: false, mensaje: `Solicitud ${idSolicitud} no encontrada` });
    }

    const sol = mapearSolicitud(solRaw);
    const destinoLat = sol.coordenadas.latitud;
    const destinoLng = sol.coordenadas.longitud;
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origenLat},${origenLng}&destination=${destinoLat},${destinoLng}&travelmode=driving`;

    const respuestaGoogleMaps = {
      solicitudId: sol.id,
      origen: { nombre: "Mi Unidad (Alfa-1)", lat: origenLat, lng: origenLng },
      destino: { nombre: `${sol.tipoEmergencia} - ${sol.direccion}`, lat: destinoLat, lng: destinoLng },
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
        { instruccion: "DirÃ­jase al norte por Carrera 12 hacia Calle 40", distancia: "500 m", duracion: "1 min" },
        { instruccion: "En 200m gire a la derecha por Av. Principal", distancia: "1.2 km", duracion: "3 min" },
        { instruccion: "Gire a la izquierda en Calle 45. El destino estarÃ¡ a la derecha.", distancia: "700 m", duracion: "2 min" }
      ],
      googleMapsNavigationUrl: googleMapsUrl,
      googleMapsIntentUri: `google.navigation:q=${destinoLat},${destinoLng}&mode=d`
    };

    res.json({ ok: true, data: respuestaGoogleMaps });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/v1/geo/zonas-riesgo', async (req, res) => {
  try {
    let raw = null;
    if (supabase) {
      const { data, error } = await supabase.from('zonas_riesgo').select('*');
      if (!error && data) raw = data;
      else if (error && !isConnectionError(error)) throw error;
    }
    if (!raw) raw = zonasFallback;

    const lista = raw.map(z => ({
      id: z.id,
      nombre: z.nombre,
      tipoRiesgo: z.tipo_riesgo,
      nivelGravedad: z.nivel_gravedad,
      descripcion: z.descripcion,
      poligonoGoogleMaps: z.poligono
    }));
    res.json({ ok: true, total: lista.length, data: lista });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/v1/geo/puntos-atencion', async (req, res) => {
  try {
    let raw = null;
    if (supabase) {
      const { data, error } = await supabase.from('puntos_atencion').select('*');
      if (!error && data) raw = data;
      else if (error && !isConnectionError(error)) throw error;
    }
    if (!raw) raw = puntosFallback;

    const lista = raw.map(p => ({
      id: p.id,
      nombre: p.nombre,
      tipo: p.tipo,
      distanciaAprox: p.distancia_aprox,
      coordenadas: { lat: Number(p.latitud), lng: Number(p.longitud) }
    }));
    res.json({ ok: true, total: lista.length, data: lista });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ==========================================
// SWAGGER UI ADAPTADO A VERCEL CON CDN
// ==========================================
const swaggerDocument = require('./swagger.json');
const CSS_URL = "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css";
const JS_URL = [
  "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.js",
  "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-standalone-preset.js"
];

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
  customCssUrl: CSS_URL,
  customJs: JS_URL
}));

app.get('/api-docs.json', (req, res) => {
  res.json(swaggerDocument);
});

app.get('/', (req, res) => {
  res.send(`
    <html>
      <head><title>Backend SOA - SENTIR API (Vercel Cloud)</title></head>
      <body style="font-family: Arial, sans-serif; padding: 40px; line-height: 1.6;">
        <h1 style="color: #1B365D;">ðŸš€ Backend SOA - Ecosistema SENTIR / SGE MÃ³vil</h1>
        <p>Estado de Base de Datos: <strong style="color: #2E7D32;">ðŸŸ¢ Supabase PostgreSQL (con Respaldo AutomÃ¡tico)</strong></p>
        <p>Servidor Serverless en la nube: <strong style="color: #2B6CB0;">â˜ï¸ Vercel Online 24/7</strong></p>
        <hr/>
        <p>ðŸ‘‰ <strong>Acceder a la documentaciÃ³n Swagger UI interactiva:</strong> <a href="/api-docs">/api-docs</a></p>
        <p>ðŸ‘‰ <strong>EspecificaciÃ³n OpenAPI (JSON):</strong> <a href="/api-docs.json">/api-docs.json</a></p>
      </body>
    </html>
  `);
});

module.exports = app;

if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor local corriendo en http://localhost:${PORT}`);
  });
}

