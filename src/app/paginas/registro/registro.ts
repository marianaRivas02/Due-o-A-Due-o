// Herramientas de Angular
import { Component, inject, signal } from '@angular/core';
// Formularios reactivos y validadores
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// Router: cambiar de página; RouterLink: enlaces
import { Router, RouterLink } from '@angular/router';
// Molde del rol (propietario o comprador)
import { Rol } from '../../modelos/usuario';
// Servicio de usuarios
import { Auth } from '../../servicios/auth';
// Los tres validadores propios
import { claveSegura } from '../../validadores/clave-segura';
import { coinciden } from '../../validadores/coinciden';
import { correoDisponible } from '../../validadores/correo-disponible';

@Component({
  // Etiqueta del componente
  selector: 'app-registro',
  // Lo que usa el HTML
  imports: [ReactiveFormsModule, RouterLink],
  // Archivos de HTML y estilos
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  // Ayudante para armar el formulario
  private readonly fb = inject(FormBuilder);
  // Servicio de usuarios
  private readonly auth = inject(Auth);
  // Router para ir al login
  private readonly router = inject(Router);

  // true mientras crea la cuenta
  protected readonly enviando = signal(false);
  // Aviso rojo general; vacío al inicio
  protected readonly errorGeneral = signal('');

  // Formulario: cada campo con su valor inicial y sus reglas
  protected readonly form = this.fb.group(
    {
      // Obligatorio, entre 3 y 40 letras
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
      email: ['', {
        // Obligatorio y con forma de correo
        validators: [Validators.required, Validators.email],
        // Pregunta si el correo ya está registrado (tarda 0,8 s, como un servidor)
        asyncValidators: [correoDisponible((correo) => this.auth.correoRegistrado(correo))],
        // Valida al salir del campo, no en cada tecla
        updateOn: 'blur',
      }],
      // Obligatorio, exactamente 10 números
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      // Empieza vacía; entre 18 y 99
      edad: [null as number | null, [Validators.required, Validators.min(18), Validators.max(99)]],
      // Empieza en propietario
      rol: ['propietario' as Rol, Validators.required],
      // Obligatoria, mínimo 8, con mayúscula y número
      clave: ['', [Validators.required, Validators.minLength(8), claveSegura()]],
      // Obligatoria
      confirmar: ['', Validators.required],
      // Tiene que estar marcada (true)
      terminos: [false, Validators.requiredTrue],
    },
    {
      // Validador de grupo: clave y confirmar deben ser iguales
      validators: coinciden('clave', 'confirmar'),
    },
  );

  // true si el campo tiene error y la persona ya pasó por él
  invalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!control && control.invalid && control.touched;
  }

  // El error "no coinciden" vive en el grupo, por eso se revisa aparte
  noCoinciden(): boolean {
    return this.form.hasError('noCoinciden') && this.form.controls.confirmar.touched;
  }

  // Botón "Crear cuenta"
  async enviar(): Promise<void> {
    // Si está mal, verificando el correo (pending) o ya enviando: muestra errores y para
    if (this.form.invalid || this.form.pending || this.enviando()) {
      this.form.markAllAsTouched();
      return;
    }

    // Pone "Creando cuenta..." (evita el doble envío)
    this.enviando.set(true);
    // Borra errores viejos
    this.errorGeneral.set('');
    // Saca los valores del formulario
    const { nombre, email, telefono, edad, rol, clave } = this.form.getRawValue();
    // Le pide a Auth que cree la cuenta y espera (?? '' por si algo llega null)
    const resultado = await this.auth.registrar({
      nombre: nombre ?? '',
      email: email ?? '',
      telefono: telefono ?? '',
      edad: edad ?? 0,
      rol: rol ?? 'propietario',
      clave: clave ?? '',
    });
    // Quita el "Creando cuenta..."
    this.enviando.set(false);

    // Si el correo ya existía: aviso rojo y para
    if (resultado === 'correo-existe') {
      this.errorGeneral.set('Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.');
      return;
    }
    // Si salió bien: va al login con el correo (?registrado=...) para que aparezca escrito
    this.router.navigate(['/login'], { queryParams: { registrado: (email ?? '').trim().toLowerCase() } });
  }
}