import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, map, timer } from 'rxjs';

/**
 * Validador asíncrono: revisa si el correo ya está registrado.
 * Recibe una función que busca el correo entre los usuarios guardados.
 * timer(800) simula la espera de una petición al servidor.
 */
export function correoDisponible(estaRegistrado: (correo: string) => boolean): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const correo = String(control.value ?? '').trim().toLowerCase();

    return timer(800).pipe( // espera 800 ms, como una petición HTTP
      map(() => (estaRegistrado(correo) ? { correoUsado: true } : null)),
    );
  };
}
