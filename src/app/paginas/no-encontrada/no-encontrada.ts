import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icono } from '../../componentes/icono/icono';

/** Página 404: aparece con cualquier dirección que no exista. */
@Component({
  selector: 'app-no-encontrada',
  imports: [RouterLink, Icono],
  template: `
    <section class="contenedor error-404" aria-labelledby="titulo-404">
      <app-icono nombre="casa" [tamano]="64" />
      <p class="codigo">404</p>
      <h1 id="titulo-404">Esta página no existe</h1>
      <p>Puede que la dirección esté mal escrita o que la página se haya movido.</p>
      <a routerLink="/" class="boton boton-naranja">Volver al inicio</a>
    </section>
  `,
  styles: `
    .error-404 { display: flex; flex-direction: column; align-items: center; gap: var(--espacio-m);
      padding-block: 4rem; text-align: center; color: var(--texto-suave); }
    .codigo { font-size: 4rem; font-weight: 800; color: var(--naranja); line-height: 1; }
    h1 { color: var(--texto); font-size: 1.5rem; }
  `,
})
export class NoEncontrada {}
