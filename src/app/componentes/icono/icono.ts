import { Component, input } from '@angular/core';

export type NombreIcono =
  | 'logo' | 'buscar' | 'entrar' | 'publicar' | 'usuario' | 'informativo' | 'soporte'
  | 'casa' | 'cama' | 'bano' | 'area' | 'menu' | 'cerrar' | 'ubicacion' | 'flechas'
  | 'imagen' | 'agarrar' | 'papelera' | 'check' | 'correo' | 'telefono' | 'salir';

/**
 * Íconos SVG dibujados con líneas (estilo del mockup).
 * Uso: <app-icono nombre="buscar" [tamano]="20" />
 * Son decorativos (aria-hidden): el texto del botón o enlace es el que se lee.
 */
@Component({
  selector: 'app-icono',
  templateUrl: './icono.html',
  styles: `:host { display: inline-flex; line-height: 0; }`,
})
export class Icono {
  readonly nombre = input.required<NombreIcono>();
  readonly tamano = input(20);
}
