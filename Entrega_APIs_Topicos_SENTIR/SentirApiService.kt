package com.sudo.sentir.data.remote

import retrofit2.Response
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.*

// ==========================================================
// CLIENTE RETROFIT CONFIGURADO PARA PRODUCCIÓN (VERCEL)
// ==========================================================
object SentirApiClient {
    private const val BASE_URL = "https://sentir-soa.vercel.app/api/v1/"

    val service: SentirApiService by lazy {
        Retrofit.Builder()
            .baseUrl(BASE_URL)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(SentirApiService::class.java)
    }
}

// ==========================================================
// INTERFAZ DE LOS 4 SERVICIOS SOA
// ==========================================================
interface SentirApiService {

    // 1. SolicitudService (Pantallas 1 y 3)
    @GET("solicitudes")
    suspend fun getSolicitudes(
        @Query("estado") estado: String? = null,
        @Query("prioridad") prioridad: String? = null
    ): Response<SolicitudesListResponse>

    @GET("solicitudes/resumen-prioridades")
    suspend fun getResumenPrioridades(): Response<ResumenResponse>

    @GET("solicitudes/{id}")
    suspend fun getDetalleSolicitud(
        @Path("id") id: String
    ): Response<SolicitudDetalleResponse>

    @POST("solicitudes")
    suspend fun crearSolicitud(
        @Body body: CrearSolicitudRequest
    ): Response<SolicitudDetalleResponse>

    @PATCH("solicitudes/{id}/prioridad")
    suspend fun cambiarPrioridad(
        @Path("id") id: String,
        @Body body: CambiarPrioridadRequest
    ): Response<SolicitudDetalleResponse>

    // 2. AfectadosService (Pantalla 5)
    @GET("solicitudes/{id}/afectados")
    suspend fun getAfectados(
        @Path("id") idSolicitud: String
    ): Response<AfectadosListResponse>

    @POST("solicitudes/{id}/afectados")
    suspend fun crearAfectado(
        @Path("id") idSolicitud: String,
        @Body body: CrearAfectadoRequest
    ): Response<PersonaUpdateResponse>

    @PUT("afectados/{id}/estado")
    suspend fun actualizarEstadoPersona(
        @Path("id") idPersona: String,
        @Body body: ActualizarEstadoPersonaRequest
    ): Response<PersonaUpdateResponse>

    // 3. AtencionEmergenciaService (Pantallas 4 y 6)
    @PATCH("solicitudes/{id}/estado")
    suspend fun cambiarEstadoSolicitud(
        @Path("id") idSolicitud: String,
        @Body body: CambiarEstadoSolicitudRequest
    ): Response<SolicitudDetalleResponse>

    @POST("solicitudes/{id}/cierre")
    suspend fun cerrarAtencion(
        @Path("id") idSolicitud: String
    ): Response<CierreResponse>

    // 4. GeoRutasService - Google Maps (Pantallas 2 y 4)
    @GET("geo/zonas-riesgo")
    suspend fun getZonasRiesgo(): Response<ZonasRiesgoResponse>

    @GET("geo/puntos-atencion")
    suspend fun getPuntosAtencion(): Response<PuntosAtencionResponse>

    @GET("geo/ruta-google-maps/{idSolicitud}")
    suspend fun getRutaGoogleMaps(
        @Path("idSolicitud") idSolicitud: String,
        @Query("origenLat") origenLat: Double? = null,
        @Query("origenLng") origenLng: Double? = null
    ): Response<RutaGoogleMapsResponse>
}

// ==========================================================
// MODELOS DE DATOS (DTOs)
// ==========================================================

data class SolicitudesListResponse(
    val ok: Boolean,
    val fuenteDatos: String?,
    val total: Int,
    val resumenPrioridades: ResumenPrioridadesDto,
    val data: List<SolicitudDto>
)

data class ResumenResponse(
    val ok: Boolean,
    val data: ResumenPrioridadesDto
)

data class ResumenPrioridadesDto(
    val critica: Int,
    val alta: Int,
    val media: Int,
    val total: Int? = null
)

data class SolicitudDetalleResponse(
    val ok: Boolean,
    val mensaje: String? = null,
    val data: SolicitudDto
)

data class SolicitudDto(
    val id: String,
    val tipo: String,
    val tipoEmergencia: String,
    val subtipo: String?,
    val descripcion: String?,
    val direccion: String,
    val sector: String?,
    val coordenadas: CoordenadasDto,
    val personas: Int,
    val cantidadPersonas: Int,
    val estado: String,
    val prioridad: String,
    val fechaRegistro: String?,
    val tiempoRespuestaMinutos: Int?
)

data class CoordenadasDto(
    val latitud: Double,
    val longitud: Double
)

data class CrearSolicitudRequest(
    val tipoEmergencia: String,
    val subtipo: String? = null,
    val descripcion: String? = null,
    val direccion: String,
    val sector: String? = "Sector Norte",
    val latitud: Double,
    val longitud: Double,
    val cantidadPersonas: Int = 1,
    val prioridad: String? = null
)

data class CambiarPrioridadRequest(
    val prioridad: String // "CRITICA", "ALTA", "MEDIA"
)

data class CambiarEstadoSolicitudRequest(
    val estado: String // "PENDIENTE", "EN_PROCESO", "ATENDIDA"
)

data class AfectadosListResponse(
    val ok: Boolean,
    val total: Int,
    val data: List<PersonaAfectadaDto>
)

data class PersonaUpdateResponse(
    val ok: Boolean,
    val mensaje: String?,
    val data: PersonaAfectadaDto
)

data class PersonaAfectadaDto(
    val id: String,
    val solicitudId: String,
    val codigoSolicitud: String,
    val alias: String,
    val nombre: String,
    val genero: String?,
    val edadAprox: Int?,
    val estado: String,
    val observacion: String?,
    val observacionTecnica: String?,
    val fechaActualizacion: String?
)

data class ActualizarEstadoPersonaRequest(
    val estado: String, // "Herida", "Estable", "Evacuada", "Atendida"
    val observacionTecnica: String
)

data class CrearAfectadoRequest(
    val alias: String,
    val genero: String? = null,
    val edadAprox: Int? = null,
    val estado: String = "Herida", // "Herida", "Estable", "Evacuada", "Atendida"
    val observacionTecnica: String? = null
)

data class CierreResponse(
    val ok: Boolean,
    val mensaje: String,
    val data: CierreDataDto
)

data class CierreDataDto(
    val solicitudId: String,
    val estadoFinal: String,
    val tiempoTotalRespuesta: String,
    val resumenAfectados: List<ResumenAfectadoCierreDto>
)

data class ResumenAfectadoCierreDto(
    val alias: String,
    val estadoFinal: String
)

data class ZonasRiesgoResponse(
    val ok: Boolean,
    val total: Int,
    val data: List<ZonaRiesgoDto>
)

data class ZonaRiesgoDto(
    val id: String,
    val nombre: String,
    val tipoRiesgo: String,
    val nivelGravedad: String,
    val descripcion: String?,
    val poligonoGoogleMaps: List<LatLngDto>
)

data class PuntosAtencionResponse(
    val ok: Boolean,
    val total: Int,
    val data: List<PuntoAtencionDto>
)

data class PuntoAtencionDto(
    val id: String,
    val nombre: String,
    val tipo: String,
    val distanciaAprox: String?,
    val coordenadas: LatLngDto
)

data class LatLngDto(
    val lat: Double,
    val lng: Double
)

data class RutaGoogleMapsResponse(
    val ok: Boolean,
    val data: RutaGoogleMapsDto
)

data class RutaGoogleMapsDto(
    val solicitudId: String,
    val origen: PuntoMapaDto,
    val destino: PuntoMapaDto,
    val resumenRuta: ResumenRutaDto,
    val polylinePuntos: List<LatLngDto>,
    val pasosNavegacion: List<PasoNavegacionDto>,
    val googleMapsNavigationUrl: String,
    val googleMapsIntentUri: String
)

data class PuntoMapaDto(
    val nombre: String,
    val lat: Double,
    val lng: Double
)

data class ResumenRutaDto(
    val distancia: String,
    val duracionMinutos: Int,
    val tiempoEstimadoTexto: String,
    val horaLlegadaEstimada: String,
    val indicacionActual: String
)

data class PasoNavegacionDto(
    val instruccion: String,
    val distancia: String,
    val duracion: String
)
