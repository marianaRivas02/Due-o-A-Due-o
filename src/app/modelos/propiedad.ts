/** Tipos de inmueble que se pueden publicar. */
export type TipoInmueble = 'apartamento' | 'casa' | 'local';

/** Una propiedad se arrienda o se vende. */
export type Operacion = 'arriendo' | 'venta';

/** Plan con el que el dueño publica (ver Informativo > Planes). */
export type Plan = 'basico' | 'destacado' | 'premium';

/** Opciones de los botones de filtro del inicio y de Buscar. */
export const FILTROS = ['todas', 'apartamentos', 'casas', 'locales', 'arriendos', 'ventas'] as const;
export type Filtro = (typeof FILTROS)[number];

/** Revisa que un texto (por ejemplo, el valor de una cookie) sea un filtro válido. */
export function esFiltro(valor: string | null): valor is Filtro {
  return FILTROS.some((f) => f === valor);
}

export interface Propiedad {
  id: number;
  titulo: string;
  tipo: TipoInmueble;
  operacion: Operacion;
  precio: number;
  barrio: string;
  ciudad: string;
  departamento: string;
  habitaciones: number;
  banos: number;
  area: number;
  descripcion: string;
  lat: number;
  lng: number;
  destacada: boolean;
  plan: Plan;
  /** Correo del dueño que la publicó. */
  propietario: string;
  /** Fotos guardadas como texto (data URL). La primera es la portada. */
  fotos: string[];
}

/** Datos que llena el dueño en el formulario de Publicar. */
export type NuevaPropiedad = Omit<Propiedad, 'id' | 'lat' | 'lng' | 'destacada' | 'propietario'>;
