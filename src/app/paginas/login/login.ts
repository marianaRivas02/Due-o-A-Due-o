// Herramientas de Angular; OnInit es para ngOnInit (ciclo de vida)
import { Component, OnInit, inject, input, signal } from '@angular/core';
// Formularios reactivos y validadores
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// Router: cambiar de página; RouterLink: enlaces
import { Router, RouterLink } from '@angular/router';
// Servicio de usuarios
import { Auth } from '../../servicios/auth';

@Component({
  // Etiqueta del componente
  selector: 'app-login',
  // Lo que usa el HTML
  imports: [ReactiveFormsModule, RouterLink],
  // Archivo HTML
  templateUrl: './login.html',
  // Usa el mismo CSS del registro (se ven igual)
  styleUrl: '../registro/registro.css',
})
export class Login implements OnInit {
  // Ayudante para armar el formulario; nonNullable: los campos nunca son null
  private readonly fb = inject(FormBuilder).nonNullable;
  // Servicio de usuarios
  protected readonly auth = inject(Auth);
  // Router para ir a otra página
  private readonly router = inject(Router);

  // Página a la que quería entrar (la manda el guard por ?volver=)
  readonly volver = input<string>('');
  // Correo con el que se acaba de registrar (?registrado=)
  readonly registrado = input<string>('');

  // true mientras está entrando
  protected readonly enviando = signal(false);
  // true si el correo o la contraseña no coinciden
  protected readonly errorCredenciales = signal(false);

  // Correo guardado en la cookie "recordar" (o vacío)
  private readonly correoRecordado = this.auth.correoRecordado();

  // Formulario con tres campos
  protected readonly form = this.fb.group({
    // Empieza con el correo recordado; obligatorio y con forma de correo
    email: [this.correoRecordado, [Validators.required, Validators.email]],
    // Obligatoria
    clave: ['', Validators.required],
    // Marcada si ya había un correo recordado
    recordar: [this.correoRecordado !== ''],
  });

  // Ciclo de vida: se ejecuta al abrir la página
  ngOnInit(): void {
    // Si viene de registrarse, escribe su correo solo
    if (this.registrado()) {
      this.form.controls.email.setValue(this.registrado());
    }
  }

  // true si el campo está mal y ya lo tocó (para mostrar el error)
  invalido(campo: 'email' | 'clave'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  // Al enviar el formulario
  async ingresar(): Promise<void> {
    // Si está mal o ya está entrando: muestra los errores y para
    if (this.form.invalid || this.enviando()) {
      this.form.markAllAsTouched();
      return;
    }

    // Pone "Ingresando..."
    this.enviando.set(true);
    // Saca los tres valores del formulario
    const { email, clave, recordar } = this.form.getRawValue();
    // Le pide a Auth que inicie sesión y espera la respuesta
    const correcto = await this.auth.iniciarSesion(email, clave, recordar);
    // Quita el "Ingresando..."
    this.enviando.set(false);

    // Si falló: aviso rojo y borra solo la contraseña
    if (!correcto) {
      this.errorCredenciales.set(true);
      this.form.controls.clave.reset();
      return;
    }

    // Solo acepta páginas internas (empiezan con "/"); si no hay, va a Mi Cuenta
    const volver = this.volver() ?? '';
    const destino = volver.startsWith('/') ? volver : '/mi-cuenta';
    // Lo lleva a esa página
    this.router.navigateByUrl(destino);
  }
}