import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/servicios/auth.service';
import { BotonComponent } from '../../ui/boton.component';

/**
 * Pantalla de entrada.
 *
 * Es la unica que vive fuera del marco de la app (no tiene menu lateral):
 * mientras no haya sesion no hay nada que mostrar en el menu.
 */
@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, BotonComponent],
  template: `
    <div class="flex min-h-screen items-center justify-center bg-slate-900 p-4">
      <div class="w-full max-w-sm">
        <div class="mb-6 text-center">
          <span
            class="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-marca-600 text-xl font-black text-white"
            aria-hidden="true"
            >DC</span
          >
          <h1 class="mt-4 text-2xl font-bold text-white">{{ appNombre }}</h1>
          <p class="mt-1 text-sm text-slate-400">{{ empresa }}</p>
        </div>

        <form
          [formGroup]="formulario"
          (ngSubmit)="entrar()"
          class="space-y-4 rounded-xl bg-white p-6 shadow-xl"
        >
          <div>
            <label class="etiqueta" for="usuario">Usuario</label>
            <input
              id="usuario"
              type="text"
              class="campo"
              formControlName="nombre_usuario"
              autocomplete="username"
              autocapitalize="none"
              spellcheck="false"
              [class.campo-invalido]="invalido('nombre_usuario')"
            />
            @if (invalido('nombre_usuario')) {
              <p class="error-campo">Escribe tu usuario.</p>
            }
          </div>

          <div>
            <label class="etiqueta" for="password">Contraseña</label>
            <input
              id="password"
              type="password"
              class="campo"
              formControlName="password"
              autocomplete="current-password"
              [class.campo-invalido]="invalido('password')"
            />
            @if (invalido('password')) {
              <p class="error-campo">Escribe tu contraseña.</p>
            }
          </div>

          <app-boton tipo="submit" tamano="grande" [anchoCompleto]="true" [cargando]="enviando()">
            Entrar
          </app-boton>
        </form>

        <p class="mt-6 text-center text-xs text-slate-500">
          Si olvidaste tu contraseña, pídele al Administrador que te la cambie.
        </p>
      </div>
    </div>
  `,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly appNombre = environment.appNombre;
  protected readonly empresa = environment.empresa;
  protected readonly enviando = signal(false);

  protected readonly formulario = this.fb.nonNullable.group({
    nombre_usuario: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected invalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return !!control && control.invalid && control.touched;
  }

  protected entrar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.auth.iniciarSesion(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.enviando.set(false);
        void this.router.navigateByUrl(this.auth.rutaInicial());
      },
      // El mensaje de error ya lo muestra el interceptor.
      error: () => this.enviando.set(false),
    });
  }
}
