// Herramientas para crear un validador de formulario
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validador propio: la contraseña debe tener al menos una mayúscula y un número
// Devuelve null si está bien, o un error diciendo qué falta
export function claveSegura(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    // Lo que escribió la persona; si no hay nada, texto vacío
    const valor: string = control.value ?? '';

    // Si está vacío no dice nada; de eso se encarga required
    if (!valor) return null;

    // true si no tiene ninguna mayúscula
    const faltaMayuscula = !/[A-Z]/.test(valor);
    // true si no tiene ningún número
    const faltaNumero = !/[0-9]/.test(valor);

    // Si falta alguna de las dos, devuelve el error con lo que falta
    if (faltaMayuscula || faltaNumero) {
      return { claveSegura: { faltaMayuscula, faltaNumero } };
    }
    // Tiene las dos: sin error
    return null;
  };
}