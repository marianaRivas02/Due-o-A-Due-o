// Herramientas de Angular
import { Component, computed, inject, signal } from '@angular/core';
// Formularios reactivos (para la barra de búsqueda)
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
// Router: cambiar de página; RouterLink: enlaces
import { Router, RouterLink } from '@angular/router';
// Componentes que usa el HTML
import { Filtros } from '../../componentes/filtros/filtros';
import { Icono, NombreIcono } from '../../componentes/icono/icono';
import { TarjetaPropiedad } from '../../componentes/tarjeta-propiedad/tarjeta-propiedad';
// Molde de filtro y función que revisa si es válido
import { Filtro, esFiltro } from '../../modelos/propiedad';
// Servicios: usuarios, cookies y casas
import { Auth } from '../../servicios/auth';
import { COOKIES, Cookies } from '../../servicios/cookies';
import { Propiedades } from '../../servicios/propiedades';

// Molde de cada tarjeta de "Secciones principales"
interface Seccion {
  titulo: string;
  texto: string;
  ruta: string;
  icono: NombreIcono;
  // Solo puede ser uno de estos colores
  color: 'azul' | 'naranja' | 'verde' | 'morado' | 'rosa';
}

@Component({
  // Etiqueta del componente
  selector: 'app-inicio',
  // Lo que usa el HTML
  imports: [ReactiveFormsModule, RouterLink, Filtros, Icono, TarjetaPropiedad],
  // Archivos de HTML y estilos
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {
  // Servicio de casas
  private readonly propiedades = inject(Propiedades);
  // Servicio de cookies
  private readonly cookies = inject(Cookies);
  // Router para ir a Buscar
  private readonly router = inject(Router);
  // Servicio de usuarios (para el saludo)
  protected readonly auth = inject(Auth);

  // Formulario de la barra de búsqueda con un campo "texto" que nunca es null
  protected readonly buscador = new FormGroup({
    texto: new FormControl('', { nonNullable: true }),
  });

  // Filtro elegido; empieza con el de la cookie o "todas"
  protected readonly filtro = signal<Filtro>(this.filtroGuardado());

  // Destacadas filtradas con el botón, máximo 3
  protected readonly destacadas = computed(() =>
    this.propiedades.filtrar(this.propiedades.destacadas(), this.filtro()).slice(0, 3),
  );

  // Saludo: primer nombre si hay sesión, si no "usuario"
  protected readonly saludo = computed(() => {
    const sesion = this.auth.sesion();
    return sesion ? sesion.nombre.split(' ')[0] : 'usuario';
  });

  // Las 5 tarjetas de "Secciones principales"
  protected readonly secciones: Seccion[] = [
    { titulo: 'Buscar', texto: 'Encuentra miles de inmuebles', ruta: '/buscar', icono: 'buscar', color: 'azul' },
    { titulo: 'Publicar', texto: 'Vende o arrienda gratis', ruta: '/publicar', icono: 'publicar', color: 'naranja' },
    { titulo: 'Mi Cuenta', texto: 'Gestiona tus propiedades', ruta: '/mi-cuenta', icono: 'usuario', color: 'verde' },
    { titulo: 'Informativo', texto: 'Guías, arriendos, leyes', ruta: '/informativo', icono: 'informativo', color: 'morado' },
    { titulo: 'Soporte', texto: 'Ayuda, contacto, soporte', ruta: '/soporte', icono: 'soporte', color: 'rosa' },
  ];

  // Guarda el botón elegido y lo recuerda en la cookie (si aceptó)
  cambiarFiltro(filtro: Filtro): void {
    this.filtro.set(filtro);
    this.cookies.guardarPreferencia(COOKIES.filtro, filtro);
  }

  // Al enviar el buscador: va a Buscar con lo escrito (?q=...)
  buscar(): void {
    const texto = this.buscador.controls.texto.value.trim();
    this.router.navigate(['/buscar'], { queryParams: texto ? { q: texto } : {} });
  }

  // Lee el filtro de la cookie; si no es válido, "todas"
  private filtroGuardado(): Filtro {
    const valor = this.cookies.leer(COOKIES.filtro);
    return esFiltro(valor) ? valor : 'todas';
  }
}