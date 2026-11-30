// Injectable: para crear el servicio
import { Injectable } from '@angular/core';
// Molde de una ubicación: lat, lng y precisión
import { Coordenadas } from '../modelos/ubicacion';

// Tamaño de la Tierra en km, para calcular distancias
const RADIO_TIERRA_KM = 6371;

// Servicio que pregunta al navegador dónde estás y calcula distancias
@Injectable({ providedIn: 'root' })
export class Geolocalizacion {
  // Reglas para pedir la ubicación
  private readonly opciones: PositionOptions = {
    enableHighAccuracy: true, // usa el GPS si existe
    timeout: 10000, // espera máximo 10 segundos
    maximumAge: 60000, // reutiliza una ubicación de hace menos de 1 minuto
  };

  // Pregunta dónde estás; la página espera la respuesta (Promise)
  obtenerUbicacion(): Promise<Coordenadas> {
    return new Promise((resolve, reject) => {
      // Si el navegador no sabe dar ubicación, error
      if (!('geolocation' in navigator)) {
        reject(new Error('Tu navegador no permite obtener la ubicación.'));
        return;
      }
      // Le dice al navegador: "dime dónde estoy ahora"
      navigator.geolocation.getCurrentPosition(
        // Si dio permiso: devuelve latitud, longitud y precisión
        (posicion) =>
          resolve({
            lat: posicion.coords.latitude,
            lng: posicion.coords.longitude,
            precision: posicion.coords.accuracy,
          }),
        // Si falla: devuelve un mensaje claro
        (error) => reject(new Error(this.mensajeDeError(error))),
        this.opciones,
      );
    });
  }

  // Calcula los km entre dos puntos sobre la Tierra (fórmula de Haversine)
  distanciaKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
    // Pasa grados a radianes
    const radianes = (grados: number) => (grados * Math.PI) / 180;
    // Diferencia de latitud y de longitud
    const dLat = radianes(b.lat - a.lat);
    const dLng = radianes(b.lng - a.lng);
    // Cálculo de la fórmula
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(radianes(a.lat)) * Math.cos(radianes(b.lat)) * Math.sin(dLng / 2) ** 2;
    // Resultado en kilómetros
    return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(h));
  }

  // Cambia el número de error por un mensaje que se entienda
  private mensajeDeError(error: GeolocationPositionError): string {
    switch (error.code) {
      // 1: la persona tocó Bloquear
      case error.PERMISSION_DENIED:
        return 'No diste permiso para usar tu ubicación. Puedes activarlo en el candado de la barra de direcciones.';
      // 2: no se encontró la ubicación
      case error.POSITION_UNAVAILABLE:
        return 'No pudimos encontrar tu ubicación. Revisa que el GPS o el wifi estén activos.';
      // 3: se demoró demasiado
      case error.TIMEOUT:
        return 'Se demoró demasiado en encontrar tu ubicación. Inténtalo de nuevo.';
      // Cualquier otro error
      default:
        return 'Ocurrió un error al obtener tu ubicación.';
    }
  }
}