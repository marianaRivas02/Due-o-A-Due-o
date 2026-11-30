// Component para crear el componente; input para recibir datos; output para enviar avisos
import { Component, input, output } from '@angular/core';
// Tipo Filtro: solo puede ser 'todas', 'apartamentos', 'casas', 'locales', 'arriendos' o 'ventas'
import { Filtro } from '../../modelos/propiedad';

// Forma de cada botón: el valor interno y el texto que se ve
interface OpcionFiltro {
  valor: Filtro;   // nombre interno, se usa para filtrar y en la cookie
  texto: string;   // lo que se muestra en el botón
}

/** Botones de filtro (Todas, Apartamentos, Casas...). Se usa en Inicio y en Buscar. */
@Component({
  // Etiqueta para usarlo: <app-filtros />
  selector: 'app-filtros',
  // Archivo con el HTML de los botones
  templateUrl: './filtros.html',
  // Archivo con los estilos de los botones
  styleUrl: './filtros.css',
})
export class Filtros {
  // Input: el filtro elegido, que llega desde la página; por defecto 'todas'
  readonly seleccionado = input<Filtro>('todas');
  // Output: avisa a la página cuál filtro se tocó
  readonly cambio = output<Filtro>();

  // Lista de los 6 botones que se dibujan con @for en el HTML
  protected readonly opciones: OpcionFiltro[] = [
    { valor: 'todas', texto: 'Todas' },
    { valor: 'apartamentos', texto: 'Apartamentos' },
    { valor: 'casas', texto: 'Casas' },
    { valor: 'locales', texto: 'Locales' },
    { valor: 'arriendos', texto: 'Arriendos' },
    { valor: 'ventas', texto: 'Ventas' },
  ];
}