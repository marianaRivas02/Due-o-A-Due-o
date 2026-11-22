import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../servicios/auth';
import { Icono } from '../icono/icono';

interface EnlaceMenu {
  texto: string;
  ruta: string;
}

/** Barra de navegación reutilizable (se pone una sola vez en app.html). */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, Icono],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  protected readonly auth = inject(Auth);
  private readonly router = inject(Router);

  /** Controla el menú hamburguesa en celulares. */
  protected readonly menuAbierto = signal(false);

  protected readonly enlaces: EnlaceMenu[] = [
    { texto: 'Inicio', ruta: '/' },
    { texto: 'Buscar', ruta: '/buscar' },
    { texto: 'Publicar', ruta: '/publicar' },
    { texto: 'Mi Cuenta', ruta: '/mi-cuenta' },
    { texto: 'Informativo', ruta: '/informativo' },
    { texto: 'Soporte', ruta: '/soporte' },
  ];

  alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.cerrarMenu();
    this.router.navigate(['/']);
  }
}
