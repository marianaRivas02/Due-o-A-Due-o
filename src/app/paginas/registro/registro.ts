import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Rol } from '../../modelos/usuario';
import { Auth } from '../../servicios/auth';
import { claveSegura } from '../../validadores/clave-segura';
import { coinciden } from '../../validadores/coinciden';
import { correoDisponible } from '../../validadores/correo-disponible';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected readonly enviando = signal(false);
  protected readonly errorGeneral = signal('');

  protected readonly form = this.fb.group(
    {
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
      email: ['', {
        validators: [Validators.required, Validators.email],
        // Pregunta si el correo ya está registrado (tarda 0,8 s, como un servidor)
        asyncValidators: [correoDisponible((correo) => this.auth.correoRegistrado(correo))],
        updateOn: 'blur', // valida al salir del campo, no en cada tecla
      }],
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      edad: [null as number | null, [Validators.required, Validators.min(18), Validators.max(99)]],
      rol: ['propietario' as Rol, Validators.required],
      clave: ['', [Validators.required, Validators.minLength(8), claveSegura()]],
      confirmar: ['', Validators.required],
      terminos: [false, Validators.requiredTrue],
    },
    {
      validators: coinciden('clave', 'confirmar'),
    },
  );

  /** true si el campo tiene error y la persona ya pasó por él. */
  invalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!control && control.invalid && control.touched;
  }

  /** El error "no coinciden" vive en el grupo, por eso se revisa aparte. */
  noCoinciden(): boolean {
    return this.form.hasError('noCoinciden') && this.form.controls.confirmar.touched;
  }

  async enviar(): Promise<void> {
    // pending = el correo todavía se está verificando
    if (this.form.invalid || this.form.pending || this.enviando()) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true); // evita el doble envío
    this.errorGeneral.set('');
    const { nombre, email, telefono, edad, rol, clave } = this.form.getRawValue();
    const resultado = await this.auth.registrar({
      nombre: nombre ?? '',
      email: email ?? '',
      telefono: telefono ?? '',
      edad: edad ?? 0,
      rol: rol ?? 'propietario',
      clave: clave ?? '',
    });
    this.enviando.set(false);

    if (resultado === 'correo-existe') {
      this.errorGeneral.set('Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.');
      return;
    }
    this.router.navigate(['/login'], { queryParams: { registrado: (email ?? '').trim().toLowerCase() } });
  }
}
