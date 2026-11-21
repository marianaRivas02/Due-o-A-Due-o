import { Pipe, PipeTransform } from '@angular/core';
import { Operacion } from '../modelos/propiedad';

/** Muestra el precio como en el mockup: $2.400.000/mes o $1.200.000.000 */
@Pipe({ name: 'precio' })
export class PrecioPipe implements PipeTransform {
  transform(valor: number, operacion: Operacion): string {
    const texto = '$' + valor.toLocaleString('es-CO');
    return operacion === 'arriendo' ? `${texto}/mes` : texto;
  }
}
