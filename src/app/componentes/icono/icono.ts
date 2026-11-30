// Component para crear el componente; input para recibir datos
import { Component, input } from '@angular/core';

// Lista de los 22 nombres de íconos permitidos; si se escribe otro, TypeScript marca error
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
  // Etiqueta para usarlo: <app-icono nombre="casa" />
  selector: 'app-icono',
  // Archivo con los dibujos de los íconos
  templateUrl: './icono.html',
  // Estilo escrito aquí mismo: el ícono queda en línea con el texto y sin espacio extra abajo
  styles: `:host { display: inline-flex; line-height: 0; }`,
})
export class Icono {
  // Input obligatorio: nombre del ícono a dibujar (uno de la lista NombreIcono)
  readonly nombre = input.required<NombreIcono>();
  // Input opcional: tamaño en pixeles; si no se pasa, mide 20
  readonly tamano = input(20);
}