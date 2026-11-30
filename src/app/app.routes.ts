// Tipo para la lista de rutas
import { Routes } from '@angular/router';
// Portero: revisa si hay sesión
import { authGuard } from './guards/auth-guard';
// Inicio se trae de una vez porque es la primera página
import { Inicio } from './paginas/inicio/inicio';

// Mapa de la app: qué página se abre con cada dirección
export const routes: Routes = [
  // Inicio (dirección vacía); se carga de una vez
  { path: '', component: Inicio, title: 'Dueño a Dueño · Inicio' },
  // Buscar; lazy: se descarga solo al visitarla
  {
    path: 'buscar',
    title: 'Buscar · Dueño a Dueño',
    loadComponent: () => import('./paginas/buscar/buscar').then((m) => m.Buscar),
  },
  // Detalle; :id cambia según la casa (ej. /propiedad/2)
  {
    path: 'propiedad/:id',
    title: 'Detalle de propiedad · Dueño a Dueño',
    loadComponent: () =>
      import('./paginas/detalle-propiedad/detalle-propiedad').then((m) => m.DetallePropiedad),
  },
  // Publicar; protegida con el guard (pide sesión)
  {
    path: 'publicar',
    title: 'Publicar · Dueño a Dueño',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/publicar/publicar').then((m) => m.Publicar),
  },
  // Mi Cuenta; protegida con el guard
  {
    path: 'mi-cuenta',
    title: 'Mi Cuenta · Dueño a Dueño',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/mi-cuenta/mi-cuenta').then((m) => m.MiCuenta),
  },
  // Informativo
  {
    path: 'informativo',
    title: 'Informativo · Dueño a Dueño',
    loadComponent: () => import('./paginas/informativo/informativo').then((m) => m.Informativo),
  },
  // Soporte
  {
    path: 'soporte',
    title: 'Soporte · Dueño a Dueño',
    loadComponent: () => import('./paginas/soporte/soporte').then((m) => m.Soporte),
  },
  // Iniciar sesión
  {
    path: 'login',
    title: 'Iniciar sesión · Dueño a Dueño',
    loadComponent: () => import('./paginas/login/login').then((m) => m.Login),
  },
  // Crear cuenta
  {
    path: 'registro',
    title: 'Crear cuenta · Dueño a Dueño',
    loadComponent: () => import('./paginas/registro/registro').then((m) => m.Registro),
  },
  // 404: cualquier dirección que no existe; siempre de última
  {
    path: '**',
    title: 'Página no encontrada · Dueño a Dueño',
    loadComponent: () => import('./paginas/no-encontrada/no-encontrada').then((m) => m.NoEncontrada),
  },
];