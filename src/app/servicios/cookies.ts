import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type Consentimiento = 'aceptado' | 'rechazado';

export interface CookieGuardada {
  nombre: string;
  valor: string;
}

/** Nombres de todas las cookies que usa la página (en un solo lugar). */
export const COOKIES = {
  consentimiento: 'dad_consentimiento',
  filtro: 'dad_filtro',
  recordarUsuario: 'dad_recordar',
} as const;

/**
 * Servicio para guardar, leer y eliminar cookies.
 * Usa document.cookie, igual que en la clase de Web Storage.
 */
@Injectable({ providedIn: 'root' })
export class Cookies {
  private readonly documento = inject(DOCUMENT);

  /** null = la persona todavía no ha respondido el banner. */
  readonly consentimiento = signal<Consentimiento | null>(this.leerConsentimiento());

  guardar(nombre: string, valor: string, dias: number): void {
    const segundos = dias * 24 * 60 * 60;
    this.documento.cookie =
      `${nombre}=${encodeURIComponent(valor)}; max-age=${segundos}; path=/; SameSite=Lax`;
  }

  leer(nombre: string): string | null {
    const pares = this.documento.cookie ? this.documento.cookie.split('; ') : [];
    for (const par of pares) {
      const [clave, ...resto] = par.split('=');
      if (clave === nombre) {
        return decodeURIComponent(resto.join('='));
      }
    }
    return null;
  }

  /** Para borrar una cookie se vuelve a escribir con max-age=0. */
  eliminar(nombre: string): void {
    this.documento.cookie = `${nombre}=; max-age=0; path=/; SameSite=Lax`;
  }

  /** Lista las cookies propias de la página con su valor (se muestra en Mi Cuenta). */
  listarPropias(): CookieGuardada[] {
    const lista: CookieGuardada[] = [];
    for (const nombre of Object.values(COOKIES)) {
      const valor = this.leer(nombre);
      if (valor !== null) {
        lista.push({ nombre, valor });
      }
    }
    return lista;
  }

  aceptar(): void {
    this.guardar(COOKIES.consentimiento, 'aceptado', 365);
    this.consentimiento.set('aceptado');
  }

  /** Si rechaza, se guarda la respuesta y se borran las cookies de preferencias. */
  rechazar(): void {
    this.guardar(COOKIES.consentimiento, 'rechazado', 365);
    this.eliminar(COOKIES.filtro);
    this.eliminar(COOKIES.recordarUsuario);
    this.consentimiento.set('rechazado');
  }

  /** Borra todas las cookies de la página y vuelve a mostrar el banner. */
  eliminarTodas(): void {
    Object.values(COOKIES).forEach((nombre) => this.eliminar(nombre));
    this.consentimiento.set(null);
  }

  /** Guarda una preferencia solo si la persona aceptó las cookies. */
  guardarPreferencia(nombre: string, valor: string): void {
    if (this.puedeGuardarPreferencias()) {
      this.guardar(nombre, valor, 180);
    }
  }

  puedeGuardarPreferencias(): boolean {
    return this.consentimiento() === 'aceptado';
  }

  private leerConsentimiento(): Consentimiento | null {
    const valor = this.leer(COOKIES.consentimiento);
    return valor === 'aceptado' || valor === 'rechazado' ? valor : null;
  }
}
