// Component para crear el componente e input para recibir datos
import { Component, input } from '@angular/core';
// RouterLink permite usar routerLink en el botón "Ver detalle"
import { RouterLink } from '@angular/router';
// Interfaz Propiedad: la forma de los datos de una propiedad
import { Propiedad } from '../../modelos/propiedad';
// Pipe que muestra el precio como $2.400.000/mes
import { PrecioPipe } from '../../pipes/precio-pipe';
// Componente de íconos (casa, cama, baño, área, ubicación)
import { Icono } from '../icono/icono';

/** Tarjeta de una propiedad. Se reutiliza en Inicio, Buscar y Mi Cuenta. */
@Component({
  // Etiqueta para usarlo: <app-tarjeta-propiedad [propiedad]="p" />
  selector: 'app-tarjeta-propiedad',
  // Lo que usa el HTML: el enlace, el pipe del precio y los íconos
  imports: [RouterLink, PrecioPipe, Icono],
  // Archivo con el HTML de la tarjeta
  templateUrl: './tarjeta-propiedad.html',
  // Archivo con los estilos de la tarjeta
  styleUrl: './tarjeta-propiedad.css',
})
export class TarjetaPropiedad {
  // Input obligatorio: la propiedad que se va a mostrar en la tarjeta
  readonly propiedad = input.required<Propiedad>();
  /** Distancia opcional (la muestra Buscar cuando se usa la ubicación). */
  // Puede ser un número o null; si no se pasa, es null y no se muestra
  readonly distanciaKm = input<number | null>(null);
}