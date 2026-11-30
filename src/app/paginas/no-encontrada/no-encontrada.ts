// Component: para crear el componente
import { Component } from '@angular/core';
// RouterLink: para el botón "Volver al inicio"
import { RouterLink } from '@angular/router';
// Componente de íconos
import { Icono } from '../../componentes/icono/icono';

// Página 404: aparece con cualquier dirección que no exista
@Component({
  // Etiqueta del componente
  selector: 'app-no-encontrada',
  // Lo que usa el HTML
  imports: [RouterLink, Icono],
  // El HTML va aquí mismo (no en archivo aparte) porque es corto
  template: `
    <!-- Bloque centrado del error -->
    <section class="contenedor error-404" aria-labelledby="titulo-404">
      <!-- Casita grande -->
      <app-icono nombre="casa" [tamano]="64" />
      <!-- El número 404 en naranja -->
      <p class="codigo">404</p>
      <h1 id="titulo-404">Esta página no existe</h1>
      <p>Puede que la dirección esté mal escrita o que la página se haya movido.</p>
      <!-- Botón para volver al inicio -->
      <a routerLink="/" class="boton boton-naranja">Volver al inicio</a>
    </section>
  `,
  // El CSS también va aquí mismo
  styles: `
    /* Todo en columna, centrado y con espacio arriba y abajo */
    .error-404 {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--espacio-m);
      padding-block: 4rem;
      text-align: center;
      color: var(--texto-suave);
    }
    /* El 404 grande, naranja y muy negrita */
    .codigo {
      font-size: 4rem;
      font-weight: 800;
      color: var(--naranja);
      line-height: 1;
    }
    /* Título oscuro */
    h1 {
      color: var(--texto);
      font-size: 1.5rem;
    }
  `,
})
// Vacía: no necesita lógica
export class NoEncontrada {}