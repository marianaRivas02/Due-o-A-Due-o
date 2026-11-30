// Herramientas para crear un validador de formulario
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validador de grupo: revisa que dos campos tengan el mismo valor
// Se usa así: coinciden('clave', 'confirmar')
// El error queda en el formulario, no en un campo
export function coinciden(campo1: string, campo2: string): ValidatorFn {
  // Recibe el formulario entero (el grupo)
  return (grupo: AbstractControl): ValidationErrors | null => {
    // Lo que escribió en el primer campo (contraseña)
    const valor1 = grupo.get(campo1)?.value;
    // Lo que escribió en el segundo campo (confirmar)
    const valor2 = grupo.get(campo2)?.value;

    // Si falta alguno, todavía no compara
    if (!valor1 || !valor2) return null;

    // Iguales: sin error; distintos: error noCoinciden
    return valor1 === valor2 ? null : { noCoinciden: true };
  };
}