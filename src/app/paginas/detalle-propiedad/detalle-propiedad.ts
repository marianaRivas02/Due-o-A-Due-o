// Herramientas de Angular
import { Component, computed, inject, input, signal } from '@angular/core';
// Para los enlaces del HTML (login, registro, volver)
import { RouterLink } from '@angular/router';
// Componente de íconos
import { Icono } from '../../componentes/icono/icono';
// Componente del mapa
import { Mapa } from '../../componentes/mapa/mapa';
// Pipe que muestra el precio bonito
import { PrecioPipe } from '../../pipes/precio-pipe';
// Servicio de usuarios (saber si hay sesión)
import { Auth } from '../../servicios/auth';
// Servicio de las casas
import { Propiedades } from '../../servicios/propiedades';

// Página de detalle de una casa: /propiedad/:id
@Component({
  // Etiqueta del componente
  selector: 'app-detalle-propiedad',
  // Lo que usa el HTML
  imports: [RouterLink, Icono, Mapa, PrecioPipe],
  // Archivos de HTML y estilos
  templateUrl: './detalle-propiedad.html',
  styleUrl: './detalle-propiedad.css',
})
export class DetallePropiedad {
  // Servicio de casas; private porque solo lo usa este archivo
  private readonly propiedades = inject(Propiedades);
  // Servicio de usuarios; protected porque el HTML lo usa para el contacto
  protected readonly auth = inject(Auth);

  // Número de la casa que llega de la dirección (ej. /propiedad/2 → "2")
  // Llega solo gracias a withComponentInputBinding() en app.config.ts
  readonly id = input.required<string>();

  // Busca la casa con ese id; Number pasa el texto a número
  // Si no existe, queda undefined y el HTML muestra "no existe"
  protected readonly propiedad = computed(() => this.propiedades.porId(Number(this.id())));

  // Cuál foto se ve en grande; empieza en 0 (la primera)
  protected readonly fotoActual = signal(0);
}