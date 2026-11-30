// Herramientas de Angular: componente, computed, inject, input, linkedSignal y signal
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
// Componentes que usa el HTML
import { Filtros } from '../../componentes/filtros/filtros';
import { Icono } from '../../componentes/icono/icono';
import { Mapa } from '../../componentes/mapa/mapa';
import { TarjetaPropiedad } from '../../componentes/tarjeta-propiedad/tarjeta-propiedad';
// Moldes y la función que revisa si un filtro es válido
import { Filtro, Propiedad, esFiltro } from '../../modelos/propiedad';
import { Coordenadas } from '../../modelos/ubicacion';
// Servicios: cookies, ubicación y casas
import { COOKIES, Cookies } from '../../servicios/cookies';
import { Geolocalizacion } from '../../servicios/geolocalizacion';
import { Propiedades } from '../../servicios/propiedades';

// Paquetito: una casa y su distancia (null si no hay ubicación)
interface Resultado {
  propiedad: Propiedad;
  distanciaKm: number | null;
}

@Component({
  // Etiqueta del componente
  selector: 'app-buscar',
  // Lo que usa el HTML
  imports: [Filtros, Icono, Mapa, TarjetaPropiedad],
  // Archivos de HTML y estilos
  templateUrl: './buscar.html',
  styleUrl: './buscar.css',
})
export class Buscar {
  // Servicio de las casas
  private readonly propiedades = inject(Propiedades);
  // Servicio de cookies (recordar el filtro)
  private readonly cookies = inject(Cookies);
  // Servicio de ubicación
  private readonly geo = inject(Geolocalizacion);

  // Texto que llega desde el Inicio por la dirección: /buscar?q=...
  readonly q = input<string>('');

  // Copia que sí se puede cambiar; empieza con lo que llegó en q
  protected readonly texto = linkedSignal(() => this.q() ?? '');
  // Botón de filtro elegido; empieza con el de la cookie o "todas"
  protected readonly filtro = signal<Filtro>(this.filtroGuardado());
  // Dónde está la persona; null si no ha dado la ubicación
  protected readonly ubicacion = signal<Coordenadas | null>(null);
  // true mientras busca la ubicación
  protected readonly buscandoUbicacion = signal(false);
  // Mensaje de error de ubicación; vacío si no hay
  protected readonly errorUbicacion = signal('');

  // Casas que se muestran; se recalcula solo al cambiar texto, filtro o ubicación
  protected readonly resultados = computed<Resultado[]>(() => {
    // Filtra con el botón y con lo escrito
    const lista = this.propiedades.filtrar(this.propiedades.todas(), this.filtro(), this.texto());
    const yo = this.ubicacion();
    // Sin ubicación: casas sin distancia
    if (!yo) {
      return lista.map((propiedad) => ({ propiedad, distanciaKm: null }));
    }
    // Con ubicación: calcula la distancia y ordena de la más cerca a la más lejos
    return lista
      .map((propiedad) => ({ propiedad, distanciaKm: this.geo.distanciaKm(yo, propiedad) }))
      .sort((a, b) => (a.distanciaKm ?? 0) - (b.distanciaKm ?? 0));
  });

  // La primera de la lista es la más cercana; null si no hay ubicación
  protected readonly masCercana = computed(() => (this.ubicacion() ? this.resultados()[0] ?? null : null));

  // Cada vez que escribe, guarda lo que hay en la casilla
  actualizarTexto(evento: Event): void {
    this.texto.set((evento.target as HTMLInputElement).value);
  }

  // Guarda el botón elegido y lo recuerda en la cookie (si aceptó)
  cambiarFiltro(filtro: Filtro): void {
    this.filtro.set(filtro);
    this.cookies.guardarPreferencia(COOKIES.filtro, filtro);
  }

  // Botón "Usar mi ubicación"
  async usarMiUbicacion(): Promise<void> {
    // Empieza a buscar y borra errores viejos
    this.buscandoUbicacion.set(true);
    this.errorUbicacion.set('');
    try {
      // Pide la ubicación, espera y la guarda
      this.ubicacion.set(await this.geo.obtenerUbicacion());
    } catch (error) {
      // Si falla, guarda el mensaje de error
      this.errorUbicacion.set(error instanceof Error ? error.message : 'No se pudo obtener la ubicación.');
    } finally {
      // Pase lo que pase, deja de buscar
      this.buscandoUbicacion.set(false);
    }
  }

  // Botón "Quitar mi ubicación"
  quitarUbicacion(): void {
    this.ubicacion.set(null);
  }

  // Lee el filtro de la cookie; si no es válido, "todas"
  private filtroGuardado(): Filtro {
    const valor = this.cookies.leer(COOKIES.filtro);
    return esFiltro(valor) ? valor : 'todas';
  }
}