import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icono } from '../../componentes/icono/icono';
import { Mapa } from '../../componentes/mapa/mapa';
import { PrecioPipe } from '../../pipes/precio-pipe';
import { Auth } from '../../servicios/auth';
import { Propiedades } from '../../servicios/propiedades';

/** Detalle de una propiedad: /propiedad/:id */
@Component({
  selector: 'app-detalle-propiedad',
  imports: [RouterLink, Icono, Mapa, PrecioPipe],
  templateUrl: './detalle-propiedad.html',
  styleUrl: './detalle-propiedad.css',
})
export class DetallePropiedad {
  private readonly propiedades = inject(Propiedades);
  protected readonly auth = inject(Auth);

  /** Llega desde la URL gracias a withComponentInputBinding() en app.config.ts */
  readonly id = input.required<string>();

  protected readonly propiedad = computed(() => this.propiedades.porId(Number(this.id())));

  /** Posición de la foto grande que se está viendo en la galería. */
  protected readonly fotoActual = signal(0);
}
