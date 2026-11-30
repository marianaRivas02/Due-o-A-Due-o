// Component, computed (valores que se calculan solos), inject (pedir servicios) e input (recibir datos)
import { Component, computed, inject, input } from '@angular/core';
// DomSanitizer: servicio de seguridad de Angular; SafeResourceUrl: tipo de una URL marcada como segura
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

const MARGEN_GRADOS = 0.01; // cuánto alrededor del punto se ve en el mapa

/** Mapa de OpenStreetMap con un marcador. No necesita llave de API. */
@Component({
  // Etiqueta para usarlo: <app-mapa [lat]="5.07" [lng]="-75.51" />
  selector: 'app-mapa',
  // HTML escrito aquí mismo:
  // el iframe muestra el mapa (loading="lazy": carga solo cuando aparece en pantalla);
  // el enlace abre el mapa grande en otra pestaña (rel="noopener" por seguridad)
  template: `
    <iframe [src]="url()" [title]="titulo()" loading="lazy"></iframe>
    <a [href]="enlace()" target="_blank" rel="noopener">Ver mapa más grande</a>
  `,
  // CSS escrito aquí mismo: mapa de todo el ancho, 280px de alto y esquinas redondeadas; enlace azul
  styles: `
    :host { display: block; }
    iframe { width: 100%; height: 280px; border: 0; border-radius: var(--radio-m); background: var(--borde); }
    a { display: inline-block; margin-top: var(--espacio-s); color: var(--azul-claro); font-size: 0.85rem; font-weight: 600; }
  `,
})
export class Mapa {
  // Servicio de seguridad de Angular, para poder usar la URL en el iframe
  private readonly sanitizer = inject(DomSanitizer);

  // Inputs obligatorios: latitud y longitud del punto
  readonly lat = input.required<number>();
  readonly lng = input.required<number>();
  // Input opcional: nombre del mapa para lectores de pantalla
  readonly titulo = input('Mapa de la ubicación');

  /** Angular bloquea URLs en iframes por seguridad; esta es una URL fija de OpenStreetMap. */
  // computed: se recalcula solo si cambian lat o lng
  protected readonly url = computed<SafeResourceUrl>(() => {
    // Lee la latitud y la longitud de los inputs
    const [lat, lng] = [this.lat(), this.lng()];
    // Calcula las 4 esquinas del área que se ve y las une con comas
    const caja = [lng - MARGEN_GRADOS, lat - MARGEN_GRADOS, lng + MARGEN_GRADOS, lat + MARGEN_GRADOS].join(',');
    // Arma la URL con la caja y el marcador, y la marca como segura para el iframe
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.openstreetmap.org/export/embed.html?bbox=${caja}&layer=mapnik&marker=${lat},${lng}`,
    );
  });

  // URL para abrir el mapa completo en OpenStreetMap, con marcador y zoom 16
  protected readonly enlace = computed(
    () => `https://www.openstreetmap.org/?mlat=${this.lat()}&mlon=${this.lng()}#map=16/${this.lat()}/${this.lng()}`,
  );
}