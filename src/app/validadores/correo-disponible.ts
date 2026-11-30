// Herramientas para crear un validador que espera (asíncrono)
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
// Observable: respuesta que llega después; timer: esperar; map: transformar el resultado
import { Observable, map, timer } from 'rxjs';

// Validador asíncrono: revisa si el correo ya está registrado
// Recibe una función que busca el correo entre los usuarios guardados
export function correoDisponible(estaRegistrado: (correo: string) => boolean): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    // Limpia el correo: sin espacios y en minúscula
    const correo = String(control.value ?? '').trim().toLowerCase();

    // Espera 800 ms, como si le preguntara a un servidor
    return timer(800).pipe(
      // Después de esperar: si ya existe, error correoUsado; si no, null
      map(() => (estaRegistrado(correo) ? { correoUsado: true } : null)),
    );
  };
}