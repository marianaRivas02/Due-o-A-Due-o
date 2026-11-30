// Injectable: crear servicio; computed: valor que se calcula solo; inject: pedir servicios; signal: estado
import { Injectable, computed, inject, signal } from '@angular/core';
// Moldes de los datos de cuentas
import { DatosRegistro, ResultadoRegistro, Sesion, Usuario } from '../modelos/usuario';
// Servicio de cookies y nombres de las cookies
import { COOKIES, Cookies } from './cookies';

// Cajón de localStorage donde se guardan las cuentas
const CLAVE_USUARIOS = 'dad-usuarios';
// Cajón donde se guarda quién inició sesión
const CLAVE_SESION = 'dad-sesion';
// La cookie de recordar el correo dura 30 días
const DIAS_RECORDAR = 30;

// Servicio de registro, inicio y cierre de sesión; la contraseña se guarda cifrada
@Injectable({ providedIn: 'root' })
export class Auth {
  // Le pide a Angular el servicio de cookies
  private readonly cookies = inject(Cookies);

  // Quién está conectado; al cargar, lee si ya había sesión guardada
  readonly sesion = signal<Sesion | null>(this.leerSesion());
  // true si hay alguien conectado, false si no (lo usa el guard)
  readonly estaAutenticado = computed(() => this.sesion() !== null);

  // Registra una cuenta nueva
  async registrar(datos: DatosRegistro): Promise<ResultadoRegistro> {
    // Trae las cuentas que ya existen
    const usuarios = this.leerUsuarios();
    // Limpia el correo: sin espacios y en minúscula
    const email = datos.email.trim().toLowerCase();
    // Si el correo ya existe, no registra
    if (usuarios.some((u) => u.email === email)) {
      return 'correo-existe';
    }
    // Arma la cuenta nueva con la contraseña cifrada
    const nuevo: Usuario = {
      nombre: datos.nombre.trim(),
      email,
      telefono: datos.telefono,
      edad: datos.edad,
      rol: datos.rol,
      claveHash: await this.cifrar(datos.clave),
    };
    // Guarda la lista vieja más la nueva, convertida a texto
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify([...usuarios, nuevo]));
    return 'ok';
  }

  // Dice si un correo ya está registrado (lo usa el formulario de registro)
  correoRegistrado(email: string): boolean {
    const correo = email.trim().toLowerCase();
    return this.leerUsuarios().some((u) => u.email === correo);
  }

  // Inicia sesión; true si el correo y la contraseña coinciden
  async iniciarSesion(email: string, clave: string, recordar: boolean): Promise<boolean> {
    const correo = email.trim().toLowerCase();
    // Busca la cuenta con ese correo
    const usuario = this.leerUsuarios().find((u) => u.email === correo);
    // Si no existe o la contraseña no coincide, no deja entrar
    if (!usuario || usuario.claveHash !== (await this.cifrar(clave))) {
      return false;
    }
    // Arma la sesión sin contraseña
    const sesion: Sesion = { nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
    // La guarda para que siga conectada al recargar
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    // Avisa a toda la app que alguien entró
    this.sesion.set(sesion);

    // Si marcó "recordarme", guarda el correo en una cookie; si no, la borra
    if (recordar) {
      this.cookies.guardar(COOKIES.recordarUsuario, usuario.email, DIAS_RECORDAR);
    } else {
      this.cookies.eliminar(COOKIES.recordarUsuario);
    }
    return true;
  }

  // Cierra la sesión: borra lo guardado y deja la sesión vacía
  cerrarSesion(): void {
    localStorage.removeItem(CLAVE_SESION);
    this.sesion.set(null);
  }

  // Devuelve el correo recordado, o texto vacío si no hay
  correoRecordado(): string {
    return this.cookies.leer(COOKIES.recordarUsuario) ?? '';
  }

  // Convierte la contraseña en un código SHA-256 que no se puede devolver
  private async cifrar(texto: string): Promise<string> {
    // Letras a números
    const bytes = new TextEncoder().encode(texto);
    // Mezcla los números con SHA-256
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    // Pasa el resultado a texto de letras y números
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  // Lee las cuentas guardadas; si no hay o están dañadas, lista vacía
  private leerUsuarios(): Usuario[] {
    try {
      const guardados = localStorage.getItem(CLAVE_USUARIOS);
      return guardados ? (JSON.parse(guardados) as Usuario[]) : [];
    } catch {
      return [];
    }
  }

  // Lee la sesión guardada; si no hay o está dañada, null
  private leerSesion(): Sesion | null {
    try {
      const guardada = localStorage.getItem(CLAVE_SESION);
      return guardada ? (JSON.parse(guardada) as Sesion) : null;
    } catch {
      return null;
    }
  }
}