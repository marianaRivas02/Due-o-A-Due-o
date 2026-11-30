// Component para crear el componente, inject para pedir servicios y signal para el estado del menú
import { Component, inject, signal } from '@angular/core';
// Router: cambiar de página desde el código; RouterLink: enlaces; RouterLinkActive: marcar el enlace activo
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
// Servicio de usuarios: saber si hay sesión y cerrarla
import { Auth } from '../../servicios/auth';
// Componente de íconos
import { Icono } from '../icono/icono';

// Forma de cada enlace del menú: texto que se ve y ruta a donde lleva
interface EnlaceMenu {
  texto: string;
  ruta: string;
}

/** Barra de navegación reutilizable (se pone una sola vez en app.html). */
@Component({
  // Etiqueta para usarlo: <app-navbar />
  selector: 'app-navbar',
  // Lo que usa el HTML: enlaces, enlace activo e íconos
  imports: [RouterLink, RouterLinkActive, Icono],
  // Archivo con el HTML del menú
  templateUrl: './navbar.html',
  // Archivo con los estilos del menú
  styleUrl: './navbar.css',
})
export class Navbar {
  // Servicio de usuarios; protected porque el HTML lo usa para saber si hay sesión
  protected readonly auth = inject(Auth);
  // Servicio para cambiar de página; private porque solo lo usa este archivo
  private readonly router = inject(Router);

  /** Controla el menú hamburguesa en celulares. */
  // false = cerrado, true = abierto
  protected readonly menuAbierto = signal(false);

  // Lista de enlaces que el HTML recorre con @for
  protected readonly enlaces: EnlaceMenu[] = [
    { texto: 'Inicio', ruta: '/' },
    { texto: 'Buscar', ruta: '/buscar' },
    { texto: 'Publicar', ruta: '/publicar' },
    { texto: 'Mi Cuenta', ruta: '/mi-cuenta' },
    { texto: 'Informativo', ruta: '/informativo' },
    { texto: 'Soporte', ruta: '/soporte' },
  ];

  // Botón ☰: si está cerrado lo abre y si está abierto lo cierra
  alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
  }

  // Cierra el menú (al tocar el logo o un enlace en el celular)
  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  // Botón Salir: cierra la sesión, cierra el menú y lleva al inicio
  cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.cerrarMenu();
    this.router.navigate(['/']);
  }
}