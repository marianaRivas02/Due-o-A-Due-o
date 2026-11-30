// DOCUMENT: la página; por ahí se llega a document.cookie
import { DOCUMENT } from '@angular/common';
// Injectable: crear servicio; inject: pedir servicios; signal: estado
import { Injectable, inject, signal } from '@angular/core';

// La respuesta al banner solo puede ser aceptado o rechazado
export type Consentimiento = 'aceptado' | 'rechazado';

// Molde de una cookie: nombre y valor
export interface CookieGuardada {
  nombre: string;
  valor: string;
}

// Nombres de las tres cookies de la página, en un solo lugar
export const COOKIES = {
  // Si aceptó o rechazó el banner
  consentimiento: 'dad_consentimiento',
  // Último filtro usado, por ejemplo "casas"
  filtro: 'dad_filtro',
  // Correo para llenar el login
  recordarUsuario: 'dad_recordar',
} as const;

// Servicio para guardar, leer y borrar cookies
@Injectable({ providedIn: 'root' })
export class Cookies {
  // Pide la página para usar document.cookie
  private readonly documento = inject(DOCUMENT);

  // Respuesta al banner; null = todavía no respondió y el banner aparece
  readonly consentimiento = signal<Consentimiento | null>(this.leerConsentimiento());

  // Crea una cookie con nombre, valor y cuántos días dura
  guardar(nombre: string, valor: string, dias: number): void {
    // Pasa los días a segundos
    const segundos = dias * 24 * 60 * 60;
    // Escribe la cookie; max-age es cuánto dura
    this.documento.cookie = `${nombre}=${encodeURIComponent(valor)}; max-age=${segundos}; path=/; SameSite=Lax`;
  }

  // Busca una cookie por su nombre y devuelve su valor, o null si no existe
  leer(nombre: string): string | null {
    // Corta todas las cookies en pedazos, uno por cookie
    const pares = this.documento.cookie ? this.documento.cookie.split('; ') : [];
    // Revisa los pedazos uno por uno
    for (const par of pares) {
      // Parte el pedazo en nombre y valor
      const [clave, ...resto] = par.split('=');
      // Si es la que buscamos, devuelve su valor
      if (clave === nombre) {
        return decodeURIComponent(resto.join('='));
      }
    }
    // No la encontró
    return null;
  }

  // Borra una cookie: la escribe vacía y con duración cero
  eliminar(nombre: string): void {
    this.documento.cookie = `${nombre}=; max-age=0; path=/; SameSite=Lax`;
  }

  // Lista las cookies de la página que existen, con su valor (se ve en Mi Cuenta)
  listarPropias(): CookieGuardada[] {
    const lista: CookieGuardada[] = [];
    // Revisa las tres cookies
    for (const nombre of Object.values(COOKIES)) {
      const valor = this.leer(nombre);
      // Solo agrega las que existen
      if (valor !== null) {
        lista.push({ nombre, valor });
      }
    }
    return lista;
  }

  // Botón Aceptar: guarda "aceptado" por un año y quita el banner
  aceptar(): void {
    this.guardar(COOKIES.consentimiento, 'aceptado', 365);
    this.consentimiento.set('aceptado');
  }

  // Botón Rechazar: guarda "rechazado" y borra el filtro y el correo
  rechazar(): void {
    this.guardar(COOKIES.consentimiento, 'rechazado', 365);
    this.eliminar(COOKIES.filtro);
    this.eliminar(COOKIES.recordarUsuario);
    this.consentimiento.set('rechazado');
  }

  // Borra todas las cookies y vuelve a mostrar el banner
  eliminarTodas(): void {
    Object.values(COOKIES).forEach((nombre) => this.eliminar(nombre));
    this.consentimiento.set(null);
  }

  // Guarda una preferencia solo si la persona aceptó (dura 180 días)
  guardarPreferencia(nombre: string, valor: string): void {
    if (this.puedeGuardarPreferencias()) {
      this.guardar(nombre, valor, 180);
    }
  }

  // true solo si aceptó las cookies
  puedeGuardarPreferencias(): boolean {
    return this.consentimiento() === 'aceptado';
  }

  // Al abrir la página, lee si ya había respondido el banner
  private leerConsentimiento(): Consentimiento | null {
    const valor = this.leer(COOKIES.consentimiento);
    // Si dice aceptado o rechazado lo usa; si no, null
    return valor === 'aceptado' || valor === 'rechazado' ? valor : null;
  }
}