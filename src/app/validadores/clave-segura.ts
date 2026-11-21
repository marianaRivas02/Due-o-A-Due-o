import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validador propio: la contraseña debe tener al menos una mayúscula y un número.
 * Devuelve null si está bien, o { claveSegura: {...} } diciendo qué falta.
 */
export function claveSegura(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor: string = control.value ?? '';

    // Si está vacío, no opinamos: de eso se encarga required
    if (!valor) return null;

    const faltaMayuscula = !/[A-Z]/.test(valor);
    const faltaNumero = !/[0-9]/.test(valor);

    if (faltaMayuscula || faltaNumero) {
      return { claveSegura: { faltaMayuscula, faltaNumero } };
    }
    return null; // null = sin error
  };
}
