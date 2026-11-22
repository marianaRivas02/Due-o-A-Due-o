import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Propiedad } from '../../modelos/propiedad';
import { PrecioPipe } from '../../pipes/precio-pipe';
import { Icono } from '../icono/icono';

/** Tarjeta de una propiedad. Se reutiliza en Inicio, Buscar y Mi Cuenta. */
@Component({
  selector: 'app-tarjeta-propiedad',
  imports: [RouterLink, PrecioPipe, Icono],
  templateUrl: './tarjeta-propiedad.html',
  styleUrl: './tarjeta-propiedad.css',
})
export class TarjetaPropiedad {
  readonly propiedad = input.required<Propiedad>();
  /** Distancia opcional (la muestra Buscar cuando se usa la ubicación). */
  readonly distanciaKm = input<number | null>(null);
}
