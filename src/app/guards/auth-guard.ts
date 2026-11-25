import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../servicios/auth';

/**
 * Guard: si no hay sesión, manda al login y recuerda a qué página quería entrar.
 */
export const authGuard: CanActivateFn = (_ruta, estado) => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.estaAutenticado()) {
    return true;
  }
  return router.createUrlTree(['/login'], { queryParams: { volver: estado.url } });
};
