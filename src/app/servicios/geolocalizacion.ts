import { Injectable } from '@angular/core';
import { Coordenadas } from '../modelos/ubicacion';

const RADIO_TIERRA_KM = 6371;

/**
 * Servicio que usa la API de Geolocalización del navegador.
 * Convierte getCurrentPosition (que usa callbacks) en una promesa
 * y traduce los errores 1, 2 y 3 a mensajes claros.
 */
@Injectable({ providedIn: 'root' })
export class Geolocalizacion {
  private readonly opciones: PositionOptions = {
    enableHighAccuracy: true, // usa el GPS si existe
    timeout: 10000, // máximo 10 segundos
    maximumAge: 60000, // acepta una ubicación de hace menos de 1 minuto
  };

  obtenerUbicacion(): Promise<Coordenadas> {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        reject(new Error('Tu navegador no permite obtener la ubicación.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (posicion) =>
          resolve({
            lat: posicion.coords.latitude,
            lng: posicion.coords.longitude,
            precision: posicion.coords.accuracy,
          }),
        (error) => reject(new Error(this.mensajeDeError(error))),
        this.opciones,
      );
    });
  }

  /** Distancia en kilómetros entre dos puntos (fórmula de Haversine). */
  distanciaKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
    const radianes = (grados: number) => (grados * Math.PI) / 180;
    const dLat = radianes(b.lat - a.lat);
    const dLng = radianes(b.lng - a.lng);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(radianes(a.lat)) * Math.cos(radianes(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(h));
  }

  private mensajeDeError(error: GeolocationPositionError): string {
    switch (error.code) {
      case error.PERMISSION_DENIED: // 1
        return 'No diste permiso para usar tu ubicación. Puedes activarlo en el candado de la barra de direcciones.';
      case error.POSITION_UNAVAILABLE: // 2
        return 'No pudimos encontrar tu ubicación. Revisa que el GPS o el wifi estén activos.';
      case error.TIMEOUT: // 3
        return 'Se demoró demasiado en encontrar tu ubicación. Inténtalo de nuevo.';
      default:
        return 'Ocurrió un error al obtener tu ubicación.';
    }
  }
}
