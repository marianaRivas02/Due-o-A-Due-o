import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Icono } from '../../componentes/icono/icono';
import { TarjetaPropiedad } from '../../componentes/tarjeta-propiedad/tarjeta-propiedad';
import { Auth } from '../../servicios/auth';
import { Cookies } from '../../servicios/cookies';
import { Propiedades } from '../../servicios/propiedades';

/** Página protegida por authGuard: solo entra quien inició sesión. */
@Component({
  selector: 'app-mi-cuenta',
  imports: [RouterLink, Icono, TarjetaPropiedad],
  templateUrl: './mi-cuenta.html',
  styleUrl: './mi-cuenta.css',
})
export class MiCuenta {
  protected readonly auth = inject(Auth);
  protected readonly cookies = inject(Cookies);
  private readonly propiedades = inject(Propiedades);
  private readonly router = inject(Router);

  protected readonly misPublicaciones = computed(() => {
    const sesion = this.auth.sesion();
    return sesion ? this.propiedades.misPublicaciones(sesion.email) : [];
  });

  /** Se vuelve a leer cada vez que cambia algo de cookies. */
  protected readonly listaCookies = signal(this.cookies.listarPropias());
  protected readonly mensajeCookies = signal('');

  borrarCookies(): void {
    this.cookies.eliminarTodas();
    this.listaCookies.set(this.cookies.listarPropias());
    this.mensajeCookies.set('Listo: borramos todas las cookies de Dueño a Dueño.');
  }

  cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.router.navigate(['/']);
  }
}
