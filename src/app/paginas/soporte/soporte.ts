import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Icono, NombreIcono } from '../../componentes/icono/icono';

interface Ayuda {
  titulo: string;
  texto: string;
  icono: NombreIcono;
}

@Component({
  selector: 'app-soporte',
  imports: [ReactiveFormsModule, Icono],
  templateUrl: './soporte.html',
  styleUrl: './soporte.css',
})
export class Soporte {
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly enviado = signal(false);

  protected readonly ayudas: Ayuda[] = [
    { titulo: 'Centro de ayuda', texto: 'Guías para publicar, buscar y contactar dueños.', icono: 'informativo' },
    { titulo: 'Escríbenos', texto: 'soporte@duenoadueno.co', icono: 'correo' },
    { titulo: 'Llámanos', texto: '(606) 555 0101 · Lunes a viernes, 8 a. m. a 6 p. m.', icono: 'telefono' },
  ];

  protected readonly form = this.fb.group({
    nombre: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    asunto: ['ayuda', Validators.required],
    mensaje: ['', [Validators.required, Validators.minLength(10)]],
  });

  invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviado.set(true);
    this.form.reset();
  }
}
