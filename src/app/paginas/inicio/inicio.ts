import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Filtros } from '../../componentes/filtros/filtros';
import { Icono, NombreIcono } from '../../componentes/icono/icono';
import { TarjetaPropiedad } from '../../componentes/tarjeta-propiedad/tarjeta-propiedad';
import { Filtro, esFiltro } from '../../modelos/propiedad';
import { Auth } from '../../servicios/auth';
import { COOKIES, Cookies } from '../../servicios/cookies';
import { Propiedades } from '../../servicios/propiedades';

interface Seccion {
  titulo: string;
  texto: string;
  ruta: string;
  icono: NombreIcono;
  color: 'azul' | 'naranja' | 'verde' | 'morado' | 'rosa';
}

@Component({
  selector: 'app-inicio',
  imports: [ReactiveFormsModule, RouterLink, Filtros, Icono, TarjetaPropiedad],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {
  private readonly propiedades = inject(Propiedades);
  private readonly cookies = inject(Cookies);
  private readonly router = inject(Router);
  protected readonly auth = inject(Auth);

protected readonly buscador = new FormGroup({
  texto: new FormControl('', { nonNullable: true }),
});

  /** El filtro empieza con el que quedó guardado en la cookie (si existe). */
  protected readonly filtro = signal<Filtro>(this.filtroGuardado());

  protected readonly destacadas = computed(() =>
    this.propiedades.filtrar(this.propiedades.destacadas(), this.filtro()).slice(0, 3),
  );

  protected readonly saludo = computed(() => {
    const sesion = this.auth.sesion();
    return sesion ? sesion.nombre.split(' ')[0] : 'usuario';
  });

  protected readonly secciones: Seccion[] = [
    { titulo: 'Buscar', texto: 'Encuentra miles de inmuebles', ruta: '/buscar', icono: 'buscar', color: 'azul' },
    { titulo: 'Publicar', texto: 'Vende o arrienda gratis', ruta: '/publicar', icono: 'publicar', color: 'naranja' },
    { titulo: 'Mi Cuenta', texto: 'Gestiona tus propiedades', ruta: '/mi-cuenta', icono: 'usuario', color: 'verde' },
    { titulo: 'Informativo', texto: 'Guías, arriendos, leyes', ruta: '/informativo', icono: 'informativo', color: 'morado' },
    { titulo: 'Soporte', texto: 'Ayuda, contacto, soporte', ruta: '/soporte', icono: 'soporte', color: 'rosa' },
  ];

  cambiarFiltro(filtro: Filtro): void {
    this.filtro.set(filtro);
    this.cookies.guardarPreferencia(COOKIES.filtro, filtro);
  }

  buscar(): void {
    const texto = this.buscador.controls.texto.value.trim();
    this.router.navigate(['/buscar'], { queryParams: texto ? { q: texto } : {} });
  }

  private filtroGuardado(): Filtro {
    const valor = this.cookies.leer(COOKIES.filtro);
    return esFiltro(valor) ? valor : 'todas';
  }
}
