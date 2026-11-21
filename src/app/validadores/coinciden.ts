import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validador de grupo: revisa que dos campos tengan el mismo valor.
 * Se usa así: coinciden('clave', 'confirmar').
 * El error queda en form.errors, no en el campo.
 */
export function coinciden(campo1: string, campo2: string): ValidatorFn {
  return (grupo: AbstractControl): ValidationErrors | null => {
    const valor1 = grupo.get(campo1)?.value;
    const valor2 = grupo.get(campo2)?.value;

    if (!valor1 || !valor2) return null; // aún no hay qué comparar

    return valor1 === valor2 ? null : { noCoinciden: true };
  };
}
