import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

const MARGEN_GRADOS = 0.01; // cuánto alrededor del punto se ve en el mapa

/** Mapa de OpenStreetMap con un marcador. No necesita llave de API. */
@Component({
  selector: 'app-mapa',
  template: `
    <iframe [src]="url()" [title]="titulo()" loading="lazy"></iframe>
    <a [href]="enlace()" target="_blank" rel="noopener">Ver mapa más grande</a>
  `,
  styles: `
    :host { display: block; }
    iframe { width: 100%; height: 280px; border: 0; border-radius: var(--radio-m); background: var(--borde); }
    a { display: inline-block; margin-top: var(--espacio-s); color: var(--azul-claro); font-size: 0.85rem; font-weight: 600; }
  `,
})
export class Mapa {
  private readonly sanitizer = inject(DomSanitizer);

  readonly lat = input.required<number>();
  readonly lng = input.required<number>();
  readonly titulo = input('Mapa de la ubicación');

  /** Angular bloquea URLs en iframes por seguridad; esta es una URL fija de OpenStreetMap. */
  protected readonly url = computed<SafeResourceUrl>(() => {
    const [lat, lng] = [this.lat(), this.lng()];
    const caja = [lng - MARGEN_GRADOS, lat - MARGEN_GRADOS, lng + MARGEN_GRADOS, lat + MARGEN_GRADOS].join(',');
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.openstreetmap.org/export/embed.html?bbox=${caja}&layer=mapnik&marker=${lat},${lng}`,
    );
  });

  protected readonly enlace = computed(
    () => `https://www.openstreetmap.org/?mlat=${this.lat()}&mlon=${this.lng()}#map=16/${this.lat()}/${this.lng()}`,
  );
}
