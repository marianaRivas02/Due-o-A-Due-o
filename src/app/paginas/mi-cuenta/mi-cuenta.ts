// Herramientas de Angular
import { Component, computed, inject, signal } from '@angular/core';
// Router: cambiar de página; RouterLink: enlaces
import { Router, RouterLink } from '@angular/router';
// Componentes que usa el HTML
import { Icono } from '../../componentes/icono/icono';
import { TarjetaPropiedad } from '../../componentes/tarjeta-propiedad/tarjeta-propiedad';
// Servicios: usuarios, cookies y casas
import { Auth } from '../../servicios/auth';
import { Cookies } from '../../servicios/cookies';
import { Propiedades } from '../../servicios/propiedades';

// Página protegida por el guard: solo entra quien inició sesión
@Component({
  // Etiqueta del componente
  selector: 'app-mi-cuenta',
  // Lo que usa el HTML
  imports: [RouterLink, Icono, TarjetaPropiedad],
  // Archivos de HTML y estilos
  templateUrl: './mi-cuenta.html',
  styleUrl: './mi-cuenta.css',
})
export class MiCuenta {
  // Servicio de usuarios (el HTML lo usa para los datos de la sesión)
  protected readonly auth = inject(Auth);
  // Servicio de cookies
  protected readonly cookies = inject(Cookies);
  // Servicio de casas (solo lo usa este archivo)
  private readonly propiedades = inject(Propiedades);
  // Router para ir al Inicio al cerrar sesión
  private readonly router = inject(Router);

  // Casas que publicó este usuario; si no hay sesión, lista vacía
  protected readonly misPublicaciones = computed(() => {
    const sesion = this.auth.sesion();
    return sesion ? this.propiedades.misPublicaciones(sesion.email) : [];
  });

  // Lista de cookies de la página; se vuelve a leer cuando se borran
  protected readonly listaCookies = signal(this.cookies.listarPropias());
  // Mensaje verde después de borrar; vacío al inicio
  protected readonly mensajeCookies = signal('');

  // Botón "Eliminar mis cookies"
  borrarCookies(): void {
    // Borra todas las cookies
    this.cookies.eliminarTodas();
    // Vuelve a leer la lista (ahora vacía)
    this.listaCookies.set(this.cookies.listarPropias());
    // Muestra el aviso verde
    this.mensajeCookies.set('Listo: borramos todas las cookies de Dueño a Dueño.');
  }

  // Botón "Cerrar sesión"
  cerrarSesion(): void {
    // Borra la sesión
    this.auth.cerrarSesion();
    // Lleva al Inicio
    this.router.navigate(['/']);
  }
}