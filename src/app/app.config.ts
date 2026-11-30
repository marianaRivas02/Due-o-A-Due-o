// Herramientas de configuración de Angular
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
// Herramientas del router (navegación entre páginas)
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
// Lista de rutas de la app
import { routes } from './app.routes';

// Configuración general: lo que se enciende al arrancar la app
export const appConfig: ApplicationConfig = {
  providers: [
    // Está pendiente de los errores de toda la app
    provideBrowserGlobalErrorListeners(),
    // Enciende la navegación con la lista de rutas
    provideRouter(
      routes,
      // Pasa los datos de la dirección (:id, ?volver=...) como input() del componente
      withComponentInputBinding(),
      // Al cambiar de página sube al inicio, y permite enlaces a #secciones
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
    ),
  ],
};