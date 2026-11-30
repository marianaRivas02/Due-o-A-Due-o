import { Injectable, computed, inject, signal } from '@angular/core';
import { DatosRegistro, ResultadoRegistro, Sesion, Usuario } from '../modelos/usuario';
import { COOKIES, Cookies } from './cookies';

const CLAVE_USUARIOS = 'dad-usuarios';
const CLAVE_SESION = 'dad-sesion';
const DIAS_RECORDAR = 30;//la cookie de recordar el correo dura 30 dias 

/**
 * Servicio de registro, inicio y cierre de sesión.
 * Los usuarios se guardan en localStorage con la contraseña cifrada (SHA-256),
 * nunca en texto plano.
 */
@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly cookies = inject(Cookies);//le pide a angular el servicio de cookies 

  readonly sesion = signal<Sesion | null>(this.leerSesion());
  readonly estaAutenticado = computed(() => this.sesion() !== null);

  async registrar(datos: DatosRegistro): Promise<ResultadoRegistro> {
    const usuarios = this.leerUsuarios();
    const email = datos.email.trim().toLowerCase();

    if (usuarios.some((u) => u.email === email)) {
      return 'correo-existe';
    }

    const nuevo: Usuario = {
      nombre: datos.nombre.trim(),
      email,
      telefono: datos.telefono,
      edad: datos.edad,
      rol: datos.rol,
      claveHash: await this.cifrar(datos.clave),
    };
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify([...usuarios, nuevo]));
    return 'ok';
  }

  /** Lo usa el validador asíncrono del registro para saber si el correo ya existe. */
  correoRegistrado(email: string): boolean {
    const correo = email.trim().toLowerCase();
    return this.leerUsuarios().some((u) => u.email === correo);
  }

  /** Devuelve true si el correo y la contraseña coinciden con un usuario registrado. */
  async iniciarSesion(email: string, clave: string, recordar: boolean): Promise<boolean> {
    const correo = email.trim().toLowerCase();
    const usuario = this.leerUsuarios().find((u) => u.email === correo);

    if (!usuario || usuario.claveHash !== (await this.cifrar(clave))) {
      return false;
    }

    const sesion: Sesion = { nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    this.sesion.set(sesion);

    // Cookie "recordar usuario": guarda el correo para llenar el login la próxima vez.
    if (recordar) {
      this.cookies.guardar(COOKIES.recordarUsuario, usuario.email, DIAS_RECORDAR);
    } else {
      this.cookies.eliminar(COOKIES.recordarUsuario);
    }
    return true;
  }

  cerrarSesion(): void {
    localStorage.removeItem(CLAVE_SESION);
    this.sesion.set(null);
  }

  correoRecordado(): string {
    return this.cookies.leer(COOKIES.recordarUsuario) ?? '';
  }

  /** Convierte la contraseña en un hash SHA-256 con la Web Crypto API del navegador. */
  private async cifrar(texto: string): Promise<string> {
    const bytes = new TextEncoder().encode(texto);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  private leerUsuarios(): Usuario[] {
    try {
      const guardados = localStorage.getItem(CLAVE_USUARIOS);
      return guardados ? (JSON.parse(guardados) as Usuario[]) : [];
    } catch {
      return [];
    }
  }

  private leerSesion(): Sesion | null {
    try {
      const guardada = localStorage.getItem(CLAVE_SESION);
      return guardada ? (JSON.parse(guardada) as Sesion) : null;
    } catch {
      return null;
    }
  }
}
