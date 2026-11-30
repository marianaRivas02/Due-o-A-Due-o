// Injectable: crear servicio; computed: valor que se calcula solo; signal: estado
import { Injectable, computed, signal } from '@angular/core';
// Moldes de propiedad, filtro y datos del formulario
import { Filtro, NuevaPropiedad, Propiedad } from '../modelos/propiedad';

// Cajón de localStorage donde se guardan las casas publicadas
const CLAVE_PUBLICACIONES = 'dad-publicaciones';

// Centro aproximado de cada ciudad, para ubicar en el mapa las casas nuevas
const CENTRO_CIUDADES: Record<string, { lat: number; lng: number }> = {
  manizales: { lat: 5.0703, lng: -75.5138 },
  villamaria: { lat: 5.0446, lng: -75.5149 },
  chinchina: { lat: 4.9825, lng: -75.6036 },
  neira: { lat: 5.1664, lng: -75.5189 },
};

// Las 7 casas de ejemplo (las tres primeras son las del mockup)
const PROPIEDADES_BASE: Propiedad[] = [
  // Casa 1: destacada, arriendo
  {
    id: 1, titulo: 'Apartamento Moderno', tipo: 'apartamento', operacion: 'arriendo', precio: 2400000,
    barrio: 'San Jorge', ciudad: 'Manizales', departamento: 'Caldas', habitaciones: 3, banos: 2, area: 85,
    descripcion: 'Apartamento iluminado, cerca a centros comerciales y transporte público. Incluye parqueadero cubierto.',
    lat: 5.0563, lng: -75.4851, destacada: true, plan: 'destacado', propietario: 'laura@correo.com',
    fotos: ['/propiedades/apartamento-moderno.jpg'],
  },
  // Casa 2: destacada, venta
  {
    id: 2, titulo: 'Casa Campestre Con Piscina', tipo: 'casa', operacion: 'venta', precio: 1200000000,
    barrio: 'La Florida', ciudad: 'Villamaría', departamento: 'Caldas', habitaciones: 4, banos: 4, area: 250,
    descripcion: 'Casa campestre con piscina, zona BBQ y vista a la montaña. Ideal para familias grandes.',
    lat: 5.0349, lng: -75.4985, destacada: true, plan: 'premium', propietario: 'carlos@correo.com',
    fotos: ['/propiedades/casa-campestre.jpg'],
  },
  // Casa 3: destacada, arriendo
  {
    id: 3, titulo: 'Apartamento amoblado. Vista panoramica', tipo: 'apartamento', operacion: 'arriendo', precio: 3100000,
    barrio: 'La Francia', ciudad: 'Manizales', departamento: 'Caldas', habitaciones: 2, banos: 2, area: 110,
    descripcion: 'Totalmente amoblado, con balcón y vista panorámica a la ciudad. Edificio con portería 24 horas.',
    lat: 5.0567, lng: -75.4808, destacada: true, plan: 'destacado', propietario: 'sofia@correo.com',
    fotos: ['/propiedades/apartamento-amoblado.jpg'],
  },
  // Casa 4: local en arriendo
  {
    id: 4, titulo: 'Local comercial esquinero', tipo: 'local', operacion: 'arriendo', precio: 1800000,
    barrio: 'Centro', ciudad: 'Manizales', departamento: 'Caldas', habitaciones: 0, banos: 1, area: 60,
    descripcion: 'Local esquinero sobre vía principal, con alto flujo peatonal.',
    lat: 5.0689, lng: -75.5174, destacada: false, plan: 'basico', propietario: 'andres@correo.com',
    fotos: ['/propiedades/local-comercial.jpg'],
  },
  // Casa 5: casa en venta
  {
    id: 5, titulo: 'Casa familiar con patio', tipo: 'casa', operacion: 'venta', precio: 480000000,
    barrio: 'Chipre', ciudad: 'Manizales', departamento: 'Caldas', habitaciones: 3, banos: 2, area: 140,
    descripcion: 'Casa de dos pisos con patio, a pocas cuadras del monumento Los Colonizadores.',
    lat: 5.0731, lng: -75.5266, destacada: false, plan: 'basico', propietario: 'laura@correo.com',
    fotos: ['/propiedades/casa-familiar.jpg'],
  },
  // Casa 6: sin fotos, muestra la casita
  {
    id: 6, titulo: 'Apartaestudio cerca a universidades', tipo: 'apartamento', operacion: 'arriendo', precio: 1100000,
    barrio: 'Palermo', ciudad: 'Manizales', departamento: 'Caldas', habitaciones: 1, banos: 1, area: 42,
    descripcion: 'Apartaestudio ideal para estudiantes, a pocos minutos de la Universidad Autónoma.',
    lat: 5.0574, lng: -75.4925, destacada: false, plan: 'basico', propietario: 'carlos@correo.com',
    fotos: [],
  },
  // Casa 7: apartamento en venta
  {
    id: 7, titulo: 'Apartamento en conjunto cerrado', tipo: 'apartamento', operacion: 'venta', precio: 350000000,
    barrio: 'Los Cerezos', ciudad: 'Chinchiná', departamento: 'Caldas', habitaciones: 3, banos: 2, area: 72,
    descripcion: 'Conjunto con zonas verdes, gimnasio y salón social.',
    lat: 4.9851, lng: -75.6071, destacada: false, plan: 'basico', propietario: 'sofia@correo.com',
    fotos: ['/propiedades/apartamento-conjunto.jpg'],
  },
];

// Servicio que guarda y entrega las casas; las nuevas se guardan en localStorage
@Injectable({ providedIn: 'root' })
export class Propiedades {
  // Casas que publicaron los usuarios; al abrir, las lee del cajón
  private readonly publicadas = signal<Propiedad[]>(this.leerPublicadas());

  // Junta las publicadas con las de ejemplo; se actualiza sola
  readonly todas = computed(() => [...this.publicadas(), ...PROPIEDADES_BASE]);
  // Solo las destacadas (salen en el inicio)
  readonly destacadas = computed(() => this.todas().filter((p) => p.destacada));

  // Busca una casa por su número (lo usa la página de detalle)
  porId(id: number): Propiedad | undefined {
    return this.todas().find((p) => p.id === id);
  }

  // Aplica el botón de filtro y lo escrito en el buscador
  filtrar(lista: Propiedad[], filtro: Filtro, texto = ''): Propiedad[] {
    // Limpia lo que escribió la persona
    const busqueda = this.normalizar(texto);
    return lista
      // Primer filtro: el botón (casas, arriendos, etc.)
      .filter((p) => this.cumpleFiltro(p, filtro))
      // Segundo filtro: lo escrito
      .filter((p) => {
        // Si no escribió nada, pasan todas
        if (!busqueda) {
          return true;
        }
        // Busca la palabra en título, barrio, ciudad y tipo
        const enTexto = this.normalizar(`${p.titulo} ${p.barrio} ${p.ciudad} ${p.tipo}`);
        return enTexto.includes(busqueda);
      });
  }

  // Casas de un dueño (se ven en Mi Cuenta)
  misPublicaciones(email: string): Propiedad[] {
    return this.todas().filter((p) => p.propietario === email);
  }

  // Publica una casa nueva y la guarda
  publicar(datos: NuevaPropiedad, propietario: string): Propiedad {
    // Centro de la ciudad; si no está en la lista, usa Manizales
    const centro = CENTRO_CIUDADES[this.normalizar(datos.ciudad)] ?? CENTRO_CIUDADES['manizales'];
    // Arma la casa con lo del formulario más lo que pone la app
    const nueva: Propiedad = {
      ...datos,
      // Número único: la hora exacta
      id: Date.now(),
      lat: centro.lat,
      lng: centro.lng,
      // Destacada si el plan no es básico
      destacada: datos.plan !== 'basico',
      // Correo del dueño
      propietario,
    };
    // La nueva va de primera
    const lista = [nueva, ...this.publicadas()];
    try {
      // Guarda la lista en el cajón, convertida a texto
      localStorage.setItem(CLAVE_PUBLICACIONES, JSON.stringify(lista));
    } catch {
      // Si no hay espacio (muchas fotos), avisa
      throw new Error('No hay espacio para guardar tantas fotos. Quita algunas e inténtalo de nuevo.');
    }
    // Actualiza la lista para que aparezca enseguida
    this.publicadas.set(lista);
    return nueva;
  }

  // Revisa si una casa pasa el botón de filtro
  private cumpleFiltro(p: Propiedad, filtro: Filtro): boolean {
    switch (filtro) {
      case 'apartamentos':
        return p.tipo === 'apartamento';
      case 'casas':
        return p.tipo === 'casa';
      case 'locales':
        return p.tipo === 'local';
      case 'arriendos':
        return p.operacion === 'arriendo';
      case 'ventas':
        return p.operacion === 'venta';
      // "todas": pasa cualquiera
      default:
        return true;
    }
  }

  // Quita espacios, pasa a minúsculas y quita tildes ("Villamaría" = "villamaria")
  private normalizar(texto: string): string {
    return texto.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  // Lee las casas publicadas del cajón; si está dañado, lista vacía
  private leerPublicadas(): Propiedad[] {
    try {
      const guardadas = localStorage.getItem(CLAVE_PUBLICACIONES);
      const lista = guardadas ? (JSON.parse(guardadas) as Propiedad[]) : [];
      // Si una casa vieja no tiene lista de fotos, le pone una vacía
      return lista.map((p) => ({ ...p, fotos: Array.isArray(p.fotos) ? p.fotos : [] }));
    } catch {
      return [];
    }
  }
}