import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Icono } from '../../componentes/icono/icono';
import { Operacion, Plan, Propiedad, TipoInmueble } from '../../modelos/propiedad';
import { Auth } from '../../servicios/auth';
import { Propiedades } from '../../servicios/propiedades';
import { comprimirImagen } from '../../utilidades/comprimir-imagen';

interface FotoSubida {
  id: number;
  nombre: string;
  /** La foto ya reducida, como texto (data URL): sirve para verla y para guardarla. */
  url: string;
}

interface OpcionPlan {
  valor: Plan;
  nombre: string;
  precio: string;
  detalle: string;
}

const MAXIMO_FOTOS = 10;

@Component({
  selector: 'app-publicar',
  imports: [ReactiveFormsModule, RouterLink, CdkDropList, CdkDrag, Icono],
  templateUrl: './publicar.html',
  styleUrl: './publicar.css',
})
export class Publicar {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly propiedades = inject(Propiedades);
  private readonly auth = inject(Auth);

  protected readonly ciudades = ['Manizales', 'Villamaría', 'Chinchiná', 'Neira'];
  protected readonly planes: OpcionPlan[] = [
    { valor: 'basico', nombre: 'Básico', precio: '$0', detalle: '30 días · 5 fotos' },
    { valor: 'destacado', nombre: 'Destacado', precio: '$29.900/mes', detalle: 'Sale en el inicio · 10 fotos' },
    { valor: 'premium', nombre: 'Premium', precio: '$59.900/mes', detalle: 'Destacado + primero en búsquedas' },
  ];

  protected readonly form = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(70)]],
    tipo: ['apartamento' as TipoInmueble, Validators.required],
    operacion: ['arriendo' as Operacion, Validators.required],
    precio: [0, [Validators.required, Validators.min(100000)]],
    ciudad: ['Manizales', Validators.required],
    barrio: ['', Validators.required],
    habitaciones: [1, [Validators.required, Validators.min(0), Validators.max(20)]],
    banos: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    area: [50, [Validators.required, Validators.min(10)]],
    descripcion: ['', [Validators.required, Validators.minLength(20)]],
    plan: ['basico' as Plan, Validators.required],
  });

  // ----- Drag and drop de fotos -----
  protected readonly fotos = signal<FotoSubida[]>([]);
  protected readonly arrastrandoArchivo = signal(false);
  protected readonly avisoFotos = signal('');
  protected readonly procesandoFotos = signal(false);
  protected readonly errorPublicar = signal('');

  protected readonly enviando = signal(false);
  protected readonly publicada = signal<Propiedad | null>(null);

  invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  /** dragover: hay que llamar preventDefault() o el navegador no deja soltar. */
  alArrastrarEncima(evento: DragEvent): void {
    evento.preventDefault();
    this.arrastrandoArchivo.set(true);
  }

  alSalir(): void {
    this.arrastrandoArchivo.set(false);
  }

  /** drop: se leen los archivos que soltó la persona. */
  alSoltar(evento: DragEvent): void {
    evento.preventDefault();
    this.arrastrandoArchivo.set(false);
    this.agregarArchivos(evento.dataTransfer?.files ?? null);
  }

  /** Alternativa para celular o teclado: elegir las fotos con el botón. */
  alElegir(evento: Event): void {
    const entrada = evento.target as HTMLInputElement;
    this.agregarArchivos(entrada.files);
    entrada.value = ''; // permite volver a elegir la misma foto
  }

  /** Ordenar fotos arrastrándolas (Angular CDK, funciona con mouse y con el dedo). */
  reordenar(evento: CdkDragDrop<FotoSubida[]>): void {
    this.fotos.update((lista) => {
      const copia = [...lista];
      moveItemInArray(copia, evento.previousIndex, evento.currentIndex);
      return copia;
    });
  }

  /** Mover con botones (para quien no puede arrastrar). */
  mover(indice: number, direccion: -1 | 1): void {
    const destino = indice + direccion;
    this.fotos.update((lista) => {
      if (destino < 0 || destino >= lista.length) {
        return lista;
      }
      const copia = [...lista];
      moveItemInArray(copia, indice, destino);
      return copia;
    });
  }

  quitarFoto(foto: FotoSubida): void {
    this.fotos.update((lista) => lista.filter((f) => f.id !== foto.id));
  }

  publicar(): void {
    const sesion = this.auth.sesion();
    if (this.form.invalid || this.fotos().length === 0 || !sesion || this.enviando()) {
      this.form.markAllAsTouched();
      if (this.fotos().length === 0) {
        this.avisoFotos.set('Agrega al menos una foto de tu inmueble.');
      }
      return;
    }

    this.enviando.set(true);
    this.errorPublicar.set('');
    try {
      const nueva = this.propiedades.publicar(
        {
          ...this.form.getRawValue(),
          departamento: 'Caldas',
          fotos: this.fotos().map((foto) => foto.url), // se guardan las fotos en el orden elegido
        },
        sesion.email,
      );
      this.publicada.set(nueva);
      this.reiniciar();
    } catch (error) {
      this.errorPublicar.set(error instanceof Error ? error.message : 'No se pudo publicar.');
    } finally {
      this.enviando.set(false);
    }
  }

  publicarOtra(): void {
    this.publicada.set(null);
  }

  /** Revisa los archivos, reduce cada foto y la agrega a la lista. */
  private async agregarArchivos(archivos: FileList | null): Promise<void> {
    if (!archivos || archivos.length === 0) {
      return;
    }
    const imagenes = Array.from(archivos).filter((archivo) => archivo.type.startsWith('image/'));
    const espacio = MAXIMO_FOTOS - this.fotos().length;

    if (imagenes.length < archivos.length) {
      this.avisoFotos.set('Solo se aceptan imágenes (JPG, PNG o WEBP).');
    } else if (imagenes.length > espacio) {
      this.avisoFotos.set(`Puedes subir máximo ${MAXIMO_FOTOS} fotos.`);
    } else {
      this.avisoFotos.set('');
    }

    this.procesandoFotos.set(true);
    for (const [i, archivo] of imagenes.slice(0, espacio).entries()) {
      try {
        const url = await comprimirImagen(archivo);
        this.fotos.update((lista) => [...lista, { id: Date.now() + i, nombre: archivo.name, url }]);
      } catch (error) {
        this.avisoFotos.set(error instanceof Error ? error.message : 'No se pudo leer una imagen.');
      }
    }
    this.procesandoFotos.set(false);
  }

  private reiniciar(): void {
    this.fotos.set([]);
    this.form.reset();
  }
}
