// Herramienta que arranca Angular
import { bootstrapApplication } from '@angular/platform-browser';
// Configuración general (rutas, scroll, errores)
import { appConfig } from './app/app.config';
// Componente raíz
import { App } from './app/app';

// Enciende la app: pone App en <app-root> con esa configuración
bootstrapApplication(App, appConfig)
  // Si falla al arrancar, muestra el error en la consola
  .catch((err) => console.error(err));