// inject: para pedir servicios dentro de la función
import { inject } from '@angular/core';
// CanActivateFn: tipo de guard que decide si se puede entrar a una ruta; Router: para redirigir
import { CanActivateFn, Router } from '@angular/router';
// Servicio de usuarios: sabe si hay sesión
import { Auth } from '../servicios/auth';

/**
 * Guard: si no hay sesión, manda al login y recuerda a qué página quería entrar.
 */
// Es una función (no una clase); Angular la llama antes de entrar a /publicar o /mi-cuenta
// _ruta: la ruta a la que se quiere entrar (no se usa, por eso empieza con _)
// estado: guarda la dirección completa a la que se quería entrar
export const authGuard: CanActivateFn = (_ruta, estado) => {
  // Trae el servicio de usuarios
  const auth = inject(Auth);
  // Trae el router para poder redirigir
  const router = inject(Router);

  // Si hay sesión iniciada, deja entrar
  if (auth.estaAutenticado()) {
    return true;
  }
  // Si no hay sesión, manda al login y guarda en ?volver= la página que quería abrir
  // (por ejemplo /login?volver=/mi-cuenta), para devolverlo ahí después de iniciar sesión
  return router.createUrlTree(['/login'], { queryParams: { volver: estado.url } });
};