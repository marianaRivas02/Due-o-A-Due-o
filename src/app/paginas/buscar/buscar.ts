import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Filtros } from '../../componentes/filtros/filtros';
import { Icono } from '../../componentes/icono/icono';
import { Mapa } from '../../componentes/mapa/mapa';
import { TarjetaPropiedad } from '../../componentes/tarjeta-propiedad/tarjeta-propiedad';
import { Filtro, Propiedad, esFiltro } from '../../modelos/propiedad';
import { Coordenadas } from '../../modelos/ubicacion';
import { COOKIES, Cookies } from '../../servicios/cookies';
import { Geolocalizacion } from '../../servicios/geolocalizacion';
import { Propiedades } from '../../servicios/propiedades';

interface Resultado {
  propiedad: Propiedad;
  distanciaKm: number | null;
}

@Component({
  selector: 'app-buscar',
  imports: [Filtros, Icono, Mapa, TarjetaPropiedad],
  templateUrl: './buscar.html',
  styleUrl: './buscar.css',
})
export class Buscar {
  private readonly propiedades = inject(Propiedades);
  private readonly cookies = inject(Cookies);
  private readonly geo = inject(Geolocalizacion);

  /** Texto que llega desde el buscador del inicio: /buscar?q=... */
  readonly q = input<string>('');

  /** Copia editable del texto: empieza con lo que llegó en la URL. */
  protected readonly texto = linkedSignal(() => this.q() ?? '');
  protected readonly filtro = signal<Filtro>(this.filtroGuardado());

  protected readonly ubicacion = signal<Coordenadas | null>(null);
  protected readonly buscandoUbicacion = signal(false);
  protected readonly errorUbicacion = signal('');

  protected readonly resultados = computed<Resultado[]>(() => {
    const lista = this.propiedades.filtrar(this.propiedades.todas(), this.filtro(), this.texto());
    const yo = this.ubicacion();
    if (!yo) {
      return lista.map((propiedad) => ({ propiedad, distanciaKm: null }));
    }
    // Con ubicación: se calcula la distancia y se ordena de la más cercana a la más lejana.
    return lista
      .map((propiedad) => ({ propiedad, distanciaKm: this.geo.distanciaKm(yo, propiedad) }))
      .sort((a, b) => (a.distanciaKm ?? 0) - (b.distanciaKm ?? 0));
  });

  protected readonly masCercana = computed(() => (this.ubicacion() ? this.resultados()[0] ?? null : null));

  actualizarTexto(evento: Event): void {
    this.texto.set((evento.target as HTMLInputElement).value);
  }

  cambiarFiltro(filtro: Filtro): void {
    this.filtro.set(filtro);
    this.cookies.guardarPreferencia(COOKIES.filtro, filtro);
  }

  async usarMiUbicacion(): Promise<void> {
    this.buscandoUbicacion.set(true);
    this.errorUbicacion.set('');
    try {
      this.ubicacion.set(await this.geo.obtenerUbicacion());
    } catch (error) {
      this.errorUbicacion.set(error instanceof Error ? error.message : 'No se pudo obtener la ubicación.');
    } finally {
      this.buscandoUbicacion.set(false);
    }
  }

  quitarUbicacion(): void {
    this.ubicacion.set(null);
  }

  private filtroGuardado(): Filtro {
    const valor = this.cookies.leer(COOKIES.filtro);
    return esFiltro(valor) ? valor : 'todas';
  }
}
