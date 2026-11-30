// Pipe y PipeTransform sirven para crear un pipe
import { Pipe, PipeTransform } from '@angular/core';
// Tipo Operacion: 'arriendo' o 'venta'
import { Operacion } from '../modelos/propiedad';

// Muestra el precio como en el mockup: $2.400.000/mes o $1.200.000.000
// name: 'precio' es el nombre que se usa en el HTML: {{ p.precio | precio: p.operacion }}
@Pipe({ name: 'precio' })
export class PrecioPipe implements PipeTransform {
  // Recibe el número del precio y si es arriendo o venta
  transform(valor: number, operacion: Operacion): string {
    // Le pone el signo $ y los puntos de miles como en Colombia
    const texto = '$' + valor.toLocaleString('es-CO');
    // Si es arriendo agrega "/mes"; si es venta lo deja igual
    return operacion === 'arriendo' ? `${texto}/mes` : texto;
  }
}