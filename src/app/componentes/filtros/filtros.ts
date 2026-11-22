import { Component, input, output } from '@angular/core';
import { Filtro } from '../../modelos/propiedad';

interface OpcionFiltro {
  valor: Filtro;
  texto: string;
}

/** Botones de filtro (Todas, Apartamentos, Casas...). Se usa en Inicio y en Buscar. */
@Component({
  selector: 'app-filtros',
  templateUrl: './filtros.html',
  styleUrl: './filtros.css',
})
export class Filtros {
  readonly seleccionado = input<Filtro>('todas');
  readonly cambio = output<Filtro>();

  protected readonly opciones: OpcionFiltro[] = [
    { valor: 'todas', texto: 'Todas' },
    { valor: 'apartamentos', texto: 'Apartamentos' },
    { valor: 'casas', texto: 'Casas' },
    { valor: 'locales', texto: 'Locales' },
    { valor: 'arriendos', texto: 'Arriendos' },
    { valor: 'ventas', texto: 'Ventas' },
  ];
}
