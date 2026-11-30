import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../servicios/auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: '../registro/registro.css',
})
export class Login implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly auth = inject(Auth);
  private readonly router = inject(Router);

  /** Página a la que quería entrar antes de que el guard lo mandara aquí. */
  readonly volver = input<string>('');
  /** Correo que llega después de registrarse. */
  readonly registrado = input<string>('');

  protected readonly enviando = signal(false);
  protected readonly errorCredenciales = signal(false);

  /** Si existe la cookie "recordar usuario", el correo aparece ya escrito. */
  private readonly correoRecordado = this.auth.correoRecordado();

  protected readonly form = this.fb.group({
    email: [this.correoRecordado, [Validators.required, Validators.email]],
    clave: ['', Validators.required],
    recordar: [this.correoRecordado !== ''],
  });

  ngOnInit(): void {
    // Si viene de registrarse, se llena el correo con el que se registró.
    if (this.registrado()) {
      this.form.controls.email.setValue(this.registrado());
    }
  }

  invalido(campo: 'email' | 'clave'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  async ingresar(): Promise<void> {
    if (this.form.invalid || this.enviando()) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    const { email, clave, recordar } = this.form.getRawValue();
    const correcto = await this.auth.iniciarSesion(email, clave, recordar);
    this.enviando.set(false);

    if (!correcto) {
      this.errorCredenciales.set(true);
      this.form.controls.clave.reset(); // se conserva el correo, solo se borra la contraseña
      return;
    }
    // Solo se permite volver a rutas internas (empiezan con "/").
    const volver = this.volver() ?? ''; // si la URL no trae ?volver=, llega vacío
    const destino = volver.startsWith('/') ? volver : '/mi-cuenta';
    this.router.navigateByUrl(destino);
  }
}
