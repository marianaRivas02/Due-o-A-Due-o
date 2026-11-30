// Herramientas de Angular: Component para crear el componente e inject para pedir servicios
import { Component, inject } from '@angular/core';
// RouterLink permite usar routerLink en el HTML (el enlace a Mi Cuenta)
import { RouterLink } from '@angular/router';
// Servicio que guarda, lee y elimina las cookies
import { Cookies } from '../../servicios/cookies';

/** Banner que pide aceptar o rechazar las cookies. Solo aparece si aún no ha respondido. */
@Component({
  // Nombre de la etiqueta para usarlo en el HTML: <app-banner-cookies />
  selector: 'app-banner-cookies',
  // Lo que necesita el HTML de este componente: aquí solo el routerLink
  imports: [RouterLink],
  // Archivo con el HTML del aviso
  templateUrl: './banner-cookies.html',
  // Archivo con los estilos del aviso
  styleUrl: './banner-cookies.css',
})
export class BannerCookies {
  // Trae el servicio de cookies; es protected para que el HTML pueda usar
  // cookies.consentimiento(), cookies.aceptar() y cookies.rechazar()
  protected readonly cookies = inject(Cookies);
}