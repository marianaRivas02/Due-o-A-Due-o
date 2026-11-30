// Herramientas de Angular
import { Component, inject, signal } from '@angular/core';
// Formularios reactivos y validadores
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// Componente de íconos y la lista de nombres de íconos válidos
import { Icono, NombreIcono } from '../../componentes/icono/icono';

// Molde de cada tarjeta de ayuda
interface Ayuda {
  titulo: string;
  texto: string;
  icono: NombreIcono;
}

@Component({
  // Etiqueta del componente
  selector: 'app-soporte',
  // Lo que usa el HTML
  imports: [ReactiveFormsModule, Icono],
  // Archivos de HTML y estilos
  templateUrl: './soporte.html',
  styleUrl: './soporte.css',
})
export class Soporte {
  // Ayudante para armar el formulario; los campos nunca son null
  private readonly fb = inject(FormBuilder).nonNullable;

  // true después de enviar (muestra el aviso verde)
  protected readonly enviado = signal(false);

  // Las 3 tarjetas de ayuda (el HTML las recorre con @for)
  protected readonly ayudas: Ayuda[] = [
    { titulo: 'Centro de ayuda', texto: 'Guías para publicar, buscar y contactar dueños.', icono: 'informativo' },
    { titulo: 'Escríbenos', texto: 'soporte@duenoadueno.co', icono: 'correo' },
    { titulo: 'Llámanos', texto: '(606) 555 0101 · Lunes a viernes, 8 a. m. a 6 p. m.', icono: 'telefono' },
  ];

  // Formulario de contacto: cada campo con su valor inicial y sus reglas
  protected readonly form = this.fb.group({
    // Obligatorio
    nombre: ['', Validators.required],
    // Obligatorio y con forma de correo
    email: ['', [Validators.required, Validators.email]],
    // Empieza en "ayuda"
    asunto: ['ayuda', Validators.required],
    // Obligatorio, mínimo 10 letras
    mensaje: ['', [Validators.required, Validators.minLength(10)]],
  });

  // true si el campo está mal y ya lo tocó (para mostrar el error)
  invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  // Botón "Enviar mensaje"
  enviar(): void {
    // Si está mal: muestra los errores y para
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    // Muestra el aviso verde (no se envía a ningún servidor)
    this.enviado.set(true);
    // Limpia el formulario
    this.form.reset();
  }
}