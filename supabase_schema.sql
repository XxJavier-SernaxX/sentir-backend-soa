-- =========================================================================
-- ESQUEMA COMPLETO DE BASE DE DATOS SUPABASE / POSTGRESQL - PROYECTO SENTIR
-- Ecosistema SENTIR - Módulo Equipo de Emergencias (Tópicos - Equipo 1 / SOA)
-- =========================================================================

-- 1. TABLA: SOLICITUDES DE ASISTENCIA
CREATE TABLE IF NOT EXISTS public.solicitudes (
    id VARCHAR(50) PRIMARY KEY, -- Ej: 'SOL-104'
    tipo_emergencia VARCHAR(100) NOT NULL, -- 'Rescate', 'Médica', 'Evacuación', 'Víveres'
    subtipo VARCHAR(150),
    descripcion TEXT,
    direccion VARCHAR(255) NOT NULL,
    sector VARCHAR(100),
    latitud NUMERIC(10, 7) NOT NULL,
    longitud NUMERIC(10, 7) NOT NULL,
    cantidad_personas INTEGER DEFAULT 1,
    estado VARCHAR(50) DEFAULT 'PENDIENTE', -- 'PENDIENTE', 'EN_PROCESO', 'ATENDIDA'
    prioridad VARCHAR(20) DEFAULT 'MEDIA', -- 'CRITICA', 'ALTA', 'MEDIA'
    tiempo_respuesta_minutos INTEGER DEFAULT NULL,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABLA: PERSONAS AFECTADAS Y TRIAJE
CREATE TABLE IF NOT EXISTS public.personas_afectadas (
    id VARCHAR(50) PRIMARY KEY, -- Ej: 'PER-104-1'
    solicitud_id VARCHAR(50) REFERENCES public.solicitudes(id) ON DELETE CASCADE,
    alias VARCHAR(100) NOT NULL, -- Ej: 'Persona #1'
    genero VARCHAR(50), -- 'Masculino', 'Femenino', 'Menor'
    edad_aprox INTEGER,
    estado VARCHAR(50) DEFAULT 'Herida', -- 'Herida', 'Estable', 'Evacuada', 'Atendida'
    observacion_tecnica TEXT,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABLA: ZONAS DELIMITADAS DE RIESGO (POLÍGONOS GOOGLE MAPS)
CREATE TABLE IF NOT EXISTS public.zonas_riesgo (
    id VARCHAR(50) PRIMARY KEY, -- Ej: 'ZONA-A'
    nombre VARCHAR(150) NOT NULL,
    tipo_riesgo VARCHAR(100) NOT NULL,
    nivel_gravedad VARCHAR(50) DEFAULT 'CRITICA',
    descripcion TEXT,
    poligono JSONB NOT NULL, -- Arreglo de coordenadas [{lat: 4.614, lng: -74.088}, ...]
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABLA: PUNTOS DE ATENCIÓN Y ALBERGUES (MARCADORES GOOGLE MAPS)
CREATE TABLE IF NOT EXISTS public.puntos_atencion (
    id VARCHAR(50) PRIMARY KEY, -- Ej: 'PT-01'
    nombre VARCHAR(150) NOT NULL,
    tipo VARCHAR(100) NOT NULL, -- 'Puesto Médico', 'Albergue', 'Centro de Acopio'
    distancia_aprox VARCHAR(50),
    latitud NUMERIC(10, 7) NOT NULL,
    longitud NUMERIC(10, 7) NOT NULL,
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar permisos de lectura y escritura pública para el API / desarrollo
ALTER TABLE public.solicitudes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personas_afectadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zonas_riesgo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.puntos_atencion ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública de solicitudes" ON public.solicitudes FOR SELECT USING (true);
CREATE POLICY "Escritura pública de solicitudes" ON public.solicitudes FOR ALL USING (true);

CREATE POLICY "Lectura pública de personas" ON public.personas_afectadas FOR SELECT USING (true);
CREATE POLICY "Escritura pública de personas" ON public.personas_afectadas FOR ALL USING (true);

CREATE POLICY "Lectura pública de zonas" ON public.zonas_riesgo FOR SELECT USING (true);
CREATE POLICY "Lectura pública de puntos" ON public.puntos_atencion FOR SELECT USING (true);

-- =========================================================================
-- TRIGGER: ACTUALIZAR cantidad_personas AL REGISTRAR / ELIMINAR PERSONAS
-- =========================================================================
CREATE OR REPLACE FUNCTION public.actualizar_cantidad_personas()
RETURNS TRIGGER AS $$
DECLARE
    target_solicitud_id VARCHAR(50);
BEGIN
    IF (TG_OP = 'DELETE') THEN
        target_solicitud_id := OLD.solicitud_id;
    ELSE
        target_solicitud_id := NEW.solicitud_id;
    END IF;

    IF (TG_OP = 'UPDATE' AND OLD.solicitud_id IS DISTINCT FROM NEW.solicitud_id) THEN
        UPDATE public.solicitudes
        SET cantidad_personas = (
            SELECT COUNT(*) FROM public.personas_afectadas WHERE solicitud_id = OLD.solicitud_id
        ),
        actualizado_en = NOW()
        WHERE id = OLD.solicitud_id;
    END IF;

    UPDATE public.solicitudes
    SET cantidad_personas = (
        SELECT COUNT(*) FROM public.personas_afectadas WHERE solicitud_id = target_solicitud_id
    ),
    actualizado_en = NOW()
    WHERE id = target_solicitud_id;

    IF (TG_OP = 'DELETE') THEN
        RETURN OLD;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_actualizar_cantidad_personas ON public.personas_afectadas;

CREATE TRIGGER trg_actualizar_cantidad_personas
AFTER INSERT OR UPDATE OR DELETE ON public.personas_afectadas
FOR EACH ROW
EXECUTE FUNCTION public.actualizar_cantidad_personas();

-- =========================================================================
-- DATOS INICIALES (SEED DATA - EXACTOS DE LA APK Y MOCKUPS)
-- =========================================================================

-- Inserción de Solicitudes
INSERT INTO public.solicitudes (id, tipo_emergencia, subtipo, descripcion, direccion, sector, latitud, longitud, cantidad_personas, estado, prioridad)
VALUES
('SOL-104', 'Rescate', 'Atrapado en Estructura', 'Extracción de escombros y atención por colapso de pared interna.', 'Calle 45 # 12-88', 'Sector Norte', 4.6097, -74.0817, 3, 'PENDIENTE', 'CRITICA'),
('SOL-105', 'Médica', 'Trauma por Caída', 'Persona mayor con traumatismo en extremidad inferior tras caída de altura.', 'Av. Central # 89', 'Sector Centro', 4.6150, -74.0750, 1, 'PENDIENTE', 'CRITICA'),
('SOL-102', 'Evacuación', 'Riesgo Inminente de Inundación', 'Familia requiere traslado preventivo por desbordamiento de canal.', 'Carrera 10 # 34', 'Sector Norte', 4.6120, -74.0850, 5, 'EN_PROCESO', 'ALTA'),
('SOL-099', 'Víveres', 'Asistencia Humanitaria Básica', 'Entrega de kits de alimentos y agua potable para grupo aislado.', 'Diagonal 4 # 12', 'Sector Sur', 4.5980, -74.0900, 2, 'EN_PROCESO', 'MEDIA')
ON CONFLICT (id) DO NOTHING;

-- Inserción de Personas Afectadas
INSERT INTO public.personas_afectadas (id, solicitud_id, alias, genero, edad_aprox, estado, observacion_tecnica)
VALUES
('PER-104-1', 'SOL-104', 'Persona #1', 'Masculino', 35, 'Herida', 'Paciente estable. Presenta laceración leve en brazo derecho. Se inmoviliza.'),
('PER-104-2', 'SOL-104', 'Persona #2', 'Femenino', 28, 'Estable', 'Sin lesiones físicas aparentes, crisis de ansiedad controlada.'),
('PER-104-3', 'SOL-104', 'Persona #3', 'Menor', 8, 'Estable', 'Acompañado de adulto, en valoración de signos vitales.'),
('PER-105-1', 'SOL-105', 'Persona #1', 'Femenino', 72, 'Herida', 'Posible fractura de cadera, pendiente traslado a ambulancia.')
ON CONFLICT (id) DO NOTHING;

-- Inserción de Zonas de Riesgo (Polígono de inundación)
INSERT INTO public.zonas_riesgo (id, nombre, tipo_riesgo, nivel_gravedad, descripcion, poligono)
VALUES
('ZONA-A', 'Zona Afectada A', 'Inundación y Colapso', 'CRITICA', '3 Puntos críticos detectados por desbordamiento.', 
 '[{"lat": 4.6140, "lng": -74.0880}, {"lat": 4.6135, "lng": -74.0790}, {"lat": 4.6060, "lng": -74.0805}, {"lat": 4.6070, "lng": -74.0895}]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Inserción de Puntos de Atención Médica
INSERT INTO public.puntos_atencion (id, nombre, tipo, distancia_aprox, latitud, longitud)
VALUES
('PT-01', 'Pt. Atención 1 (Puesto Médico Avanzado)', 'Puesto Médico', '500m', 4.6145, -74.0890),
('PT-02', 'Centro de Acopio y Albergue Temporal', 'Albergue', '1.2km', 4.6020, -74.0780)
ON CONFLICT (id) DO NOTHING;
