// Component para crear el componente
import { Component } from '@angular/core';
// RouterLink permite usar routerLink en los enlaces del HTML
import { RouterLink } from '@angular/router';

/** Pie de página reutilizable: franja "¿Listo para publicar?" + enlaces. */
@Component({
  // Etiqueta para usarlo: <app-footer /> (se pone una sola vez en app.html)
  selector: 'app-footer',
  // Lo que necesita el HTML: los enlaces con routerLink
  imports: [RouterLink],
  // Archivo con el HTML del pie
  templateUrl: './footer.html',
  // Archivo con los estilos del pie
  styleUrl: './footer.css',
})
export class Footer {
  // Año actual; el HTML lo muestra con {{ anio }} y se actualiza solo cada año
  protected readonly anio = new Date().getFullYear();
}