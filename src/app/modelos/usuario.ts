export type Rol = 'propietario' | 'comprador';

/** Usuario tal como se guarda en localStorage (la contraseña va cifrada). */
export interface Usuario {
  nombre: string;
  email: string;
  telefono: string;
  edad: number;
  rol: Rol;
  claveHash: string;
}

/** Datos que llegan del formulario de registro. */
export interface DatosRegistro {
  nombre: string;
  email: string;
  telefono: string;
  edad: number;
  rol: Rol;
  clave: string;
}

/** Lo que se guarda de la sesión activa (nunca la contraseña). */
export interface Sesion {
  nombre: string;
  email: string;
  rol: Rol;
}

export type ResultadoRegistro = 'ok' | 'correo-existe';
