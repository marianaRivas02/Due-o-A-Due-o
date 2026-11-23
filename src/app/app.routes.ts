import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { Inicio } from './paginas/inicio/inicio';

/**
 * Rutas de la aplicación.
 * - Inicio se carga de una vez (es la primera página que se ve).
 * - Las demás usan lazy loading (loadComponent): se descargan solo cuando se visitan.
 * - Publicar y Mi Cuenta están protegidas con authGuard.
 * - '**' (404) siempre va de última.
 */
export const routes: Routes = [
  { path: '', component: Inicio, title: 'Dueño a Dueño · Inicio' },
  {
    path: 'buscar',
    title: 'Buscar · Dueño a Dueño',
    loadComponent: () => import('./paginas/buscar/buscar').then((m) => m.Buscar),
  },
  {
    path: 'propiedad/:id',
    title: 'Detalle de propiedad · Dueño a Dueño',
    loadComponent: () => import('./paginas/detalle-propiedad/detalle-propiedad').then((m) => m.DetallePropiedad),
  },
  {
    path: 'publicar',
    title: 'Publicar · Dueño a Dueño',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/publicar/publicar').then((m) => m.Publicar),
  },
  {
    path: 'mi-cuenta',
    title: 'Mi Cuenta · Dueño a Dueño',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/mi-cuenta/mi-cuenta').then((m) => m.MiCuenta),
  },
  {
    path: 'informativo',
    title: 'Informativo · Dueño a Dueño',
    loadComponent: () => import('./paginas/informativo/informativo').then((m) => m.Informativo),
  },
  {
    path: 'soporte',
    title: 'Soporte · Dueño a Dueño',
    loadComponent: () => import('./paginas/soporte/soporte').then((m) => m.Soporte),
  },
  {
    path: 'login',
    title: 'Iniciar sesión · Dueño a Dueño',
    loadComponent: () => import('./paginas/login/login').then((m) => m.Login),
  },
  {
    path: 'registro',
    title: 'Crear cuenta · Dueño a Dueño',
    loadComponent: () => import('./paginas/registro/registro').then((m) => m.Registro),
  },
  {
    path: '**',
    title: 'Página no encontrada · Dueño a Dueño',
    loadComponent: () => import('./paginas/no-encontrada/no-encontrada').then((m) => m.NoEncontrada),
  },
];
