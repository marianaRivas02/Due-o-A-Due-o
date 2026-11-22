import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Pie de página reutilizable: franja "¿Listo para publicar?" + enlaces. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  protected readonly anio = new Date().getFullYear();
}
