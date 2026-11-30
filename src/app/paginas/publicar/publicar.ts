// Angular CDK: para ordenar las fotos arrastrándolas
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
// Herramientas de Angular
import { Component, inject, signal } from '@angular/core';
// Formularios reactivos y validadores
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// Para los enlaces del HTML
import { RouterLink } from '@angular/router';
// Componente de íconos
import { Icono } from '../../componentes/icono/icono';
// Moldes de la propiedad
import { Operacion, Plan, Propiedad, TipoInmueble } from '../../modelos/propiedad';
// Servicios: usuarios y casas
import { Auth } from '../../servicios/auth';
import { Propiedades } from '../../servicios/propiedades';
// Función que achica las fotos
import { comprimirImagen } from '../../utilidades/comprimir-imagen';

// Molde de cada foto subida
interface FotoSubida {
  id: number;
  nombre: string;
  // La foto ya reducida, como texto (data URL): sirve para verla y para guardarla
  url: string;
}

// Molde de cada plan que se muestra para elegir
interface OpcionPlan {
  valor: Plan;
  nombre: string;
  precio: string;
  detalle: string;
}

// Máximo de fotos permitidas
const MAXIMO_FOTOS = 10;

@Component({
  // Etiqueta del componente
  selector: 'app-publicar',
  // Lo que usa el HTML (incluye las piezas del CDK)
  imports: [ReactiveFormsModule, RouterLink, CdkDropList, CdkDrag, Icono],
  // Archivos de HTML y estilos
  templateUrl: './publicar.html',
  styleUrl: './publicar.css',
})
export class Publicar {
  // Ayudante para armar el formulario; los campos nunca son null
  private readonly fb = inject(FormBuilder).nonNullable;
  // Servicio de casas
  private readonly propiedades = inject(Propiedades);
  // Servicio de usuarios
  private readonly auth = inject(Auth);

  // Ciudades de la lista
  protected readonly ciudades = ['Manizales', 'Villamaría', 'Chinchiná', 'Neira'];
  // Los 3 planes para elegir
  protected readonly planes: OpcionPlan[] = [
    { valor: 'basico', nombre: 'Básico', precio: '$0', detalle: '30 días · 5 fotos' },
    { valor: 'destacado', nombre: 'Destacado', precio: '$29.900/mes', detalle: 'Sale en el inicio · 10 fotos' },
    { valor: 'premium', nombre: 'Premium', precio: '$59.900/mes', detalle: 'Destacado + primero en búsquedas' },
  ];

  // Formulario: cada campo con su valor inicial y sus reglas
  protected readonly form = this.fb.group({
    // Obligatorio, entre 8 y 70 letras
    titulo: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(70)]],
    // Empieza en apartamento
    tipo: ['apartamento' as TipoInmueble, Validators.required],
    // Empieza en arriendo
    operacion: ['arriendo' as Operacion, Validators.required],
    // Mínimo $100.000
    precio: [0, [Validators.required, Validators.min(100000)]],
    // Empieza en Manizales
    ciudad: ['Manizales', Validators.required],
    // Obligatorio
    barrio: ['', Validators.required],
    // Entre 0 y 20
    habitaciones: [1, [Validators.required, Validators.min(0), Validators.max(20)]],
    // Entre 1 y 20
    banos: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    // Mínimo 10 m²
    area: [50, [Validators.required, Validators.min(10)]],
    // Mínimo 20 letras
    descripcion: ['', [Validators.required, Validators.minLength(20)]],
    // Empieza en básico
    plan: ['basico' as Plan, Validators.required],
  });

  // Lista de fotos subidas
  protected readonly fotos = signal<FotoSubida[]>([]);
  // true mientras arrastra un archivo encima de la zona
  protected readonly arrastrandoArchivo = signal(false);
  // Aviso rojo de las fotos
  protected readonly avisoFotos = signal('');
  // true mientras comprime las fotos
  protected readonly procesandoFotos = signal(false);
  // Aviso rojo si falla al publicar
  protected readonly errorPublicar = signal('');

  // true mientras publica
  protected readonly enviando = signal(false);
  // La casa recién publicada; null si todavía no publica
  protected readonly publicada = signal<Propiedad | null>(null);

  // true si el campo está mal y ya lo tocó (para mostrar el error)
  invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  // Mientras arrastra encima: preventDefault es obligatorio o el navegador no deja soltar
  alArrastrarEncima(evento: DragEvent): void {
    evento.preventDefault();
    this.arrastrandoArchivo.set(true);
  }

  // Cuando sale de la zona sin soltar
  alSalir(): void {
    this.arrastrandoArchivo.set(false);
  }

  // Cuando suelta: lee los archivos que soltó
  alSoltar(evento: DragEvent): void {
    // Evita que el navegador abra la foto en otra pestaña
    evento.preventDefault();
    this.arrastrandoArchivo.set(false);
    this.agregarArchivos(evento.dataTransfer?.files ?? null);
  }

  // Otra forma (celular o teclado): elegir las fotos con el botón
  alElegir(evento: Event): void {
    const entrada = evento.target as HTMLInputElement;
    this.agregarArchivos(entrada.files);
    // Limpia el input para poder elegir la misma foto otra vez
    entrada.value = '';
  }

  // Ordenar arrastrando (CDK): mueve la foto de la posición vieja a la nueva
  reordenar(evento: CdkDragDrop<FotoSubida[]>): void {
    this.fotos.update((lista) => {
      const copia = [...lista];
      moveItemInArray(copia, evento.previousIndex, evento.currentIndex);
      return copia;
    });
  }

  // Mover con las flechitas: -1 a la izquierda, 1 a la derecha
  mover(indice: number, direccion: -1 | 1): void {
    const destino = indice + direccion;
    this.fotos.update((lista) => {
      // Si se sale de la lista, no hace nada
      if (destino < 0 || destino >= lista.length) {
        return lista;
      }
      const copia = [...lista];
      moveItemInArray(copia, indice, destino);
      return copia;
    });
  }

  // Quitar una foto: deja todas menos esa
  quitarFoto(foto: FotoSubida): void {
    this.fotos.update((lista) => lista.filter((f) => f.id !== foto.id));
  }

  // Botón "Publicar inmueble"
  publicar(): void {
    const sesion = this.auth.sesion();
    // Si falta algo: muestra los errores y para
    if (this.form.invalid || this.fotos().length === 0 || !sesion || this.enviando()) {
      this.form.markAllAsTouched();
      if (this.fotos().length === 0) {
        this.avisoFotos.set('Agrega al menos una foto de tu inmueble.');
      }
      return;
    }

    // Pone "Publicando..." y borra errores viejos
    this.enviando.set(true);
    this.errorPublicar.set('');
    try {
      // Guarda la casa: datos del formulario + departamento + fotos
      const nueva = this.propiedades.publicar(
        {
          ...this.form.getRawValue(),
          departamento: 'Caldas',
          // Fotos en el orden que eligió (la primera es la portada)
          fotos: this.fotos().map((foto) => foto.url),
        },
        // El dueño es quien inició sesión
        sesion.email,
      );
      // Muestra la pantalla de confirmación
      this.publicada.set(nueva);
      // Limpia el formulario y las fotos
      this.reiniciar();
    } catch (error) {
      // Si falla (ej. se llenó el localStorage), muestra el aviso
      this.errorPublicar.set(error instanceof Error ? error.message : 'No se pudo publicar.');
    } finally {
      // Pase lo que pase, quita el "Publicando..."
      this.enviando.set(false);
    }
  }

  // Botón "Publicar otra": vuelve a mostrar el formulario
  publicarOtra(): void {
    this.publicada.set(null);
  }

  // Revisa los archivos, achica cada foto y la agrega a la lista
  private async agregarArchivos(archivos: FileList | null): Promise<void> {
    // Si no hay archivos, no hace nada
    if (!archivos || archivos.length === 0) {
      return;
    }
    // Se queda solo con las imágenes
    const imagenes = Array.from(archivos).filter((archivo) => archivo.type.startsWith('image/'));
    // Cuántas fotos caben todavía
    const espacio = MAXIMO_FOTOS - this.fotos().length;

    // Avisos: si había archivos que no son imágenes, o si se pasa de 10
    if (imagenes.length < archivos.length) {
      this.avisoFotos.set('Solo se aceptan imágenes (JPG, PNG o WEBP).');
    } else if (imagenes.length > espacio) {
      this.avisoFotos.set(`Puedes subir máximo ${MAXIMO_FOTOS} fotos.`);
    } else {
      this.avisoFotos.set('');
    }

    // Pone "Preparando fotos…"
    this.procesandoFotos.set(true);
    // Recorre solo las que caben
    for (const [i, archivo] of imagenes.slice(0, espacio).entries()) {
      try {
        // Achica la foto y espera
        const url = await comprimirImagen(archivo);
        // La agrega al final de la lista
        this.fotos.update((lista) => [...lista, { id: Date.now() + i, nombre: archivo.name, url }]);
      } catch (error) {
        // Si una foto no se pudo leer, avisa
        this.avisoFotos.set(error instanceof Error ? error.message : 'No se pudo leer una imagen.');
      }
    }
    // Quita el "Preparando fotos…"
    this.procesandoFotos.set(false);
  }

  // Deja el formulario y las fotos como nuevos
  private reiniciar(): void {
    this.fotos.set([]);
    this.form.reset();
  }
}