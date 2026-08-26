import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/servicios/auth.service';
import { BotonComponent } from '../../ui/boton.component';

/**
 * Pantalla de autenticación industrial.
 */
@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, BotonComponent],
  template: `
    <div class="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 overflow-hidden selection:bg-marca-500 selection:text-white">
      <!-- Ambient background decoration -->
      <div class="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-b from-marca-600/15 via-amber-600/5 to-transparent blur-3xl opacity-70"></div>
      <div class="pointer-events-none absolute -bottom-32 left-1/2 -translate-x-1/2 w-[500px] h-[400px] bg-slate-900/50 blur-3xl"></div>

      <div class="relative z-10 w-full max-w-md">
        <!-- Logo & Header -->
        <div class="mb-8 text-center">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-marca-500 to-marca-600 text-2xl font-black text-white shadow-xl shadow-marca-600/30 ring-1 ring-white/20">
            <svg class="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <h1 class="mt-5 text-3xl font-extrabold tracking-tight text-white">{{ appNombre }}</h1>
          <p class="mt-1.5 text-xs font-semibold uppercase tracking-widest text-marca-400/90">{{ empresa }} · Planta</p>
        </div>

        <!-- Form Card -->
        <div class="rounded-3xl border border-slate-800/90 bg-slate-900/90 p-7 sm:p-8 shadow-2xl backdrop-blur-xl">
          <div class="mb-6">
            <h2 class="text-lg font-bold text-white tracking-tight">Iniciar Sesión</h2>
            <p class="text-xs text-slate-400 font-medium">Ingresa con tus credenciales de planta autorizadas</p>
          </div>

          <form [formGroup]="formulario" (ngSubmit)="entrar()" class="space-y-4.5">
            <div>
              <label class="etiqueta !text-slate-300" for="usuario">Usuario de Planta</label>
              <div class="relative">
                <input
                  id="usuario"
                  type="text"
                  class="campo !bg-slate-950 !border-slate-700 !text-white placeholder:text-slate-500 focus:!border-marca-500 focus:!ring-marca-500/20"
                  placeholder="ej. admin, supervisor..."
                  formControlName="nombre_usuario"
                  autocomplete="username"
                  autocapitalize="none"
                  spellcheck="false"
                  [class.campo-invalido]="invalido('nombre_usuario')"
                />
              </div>
              @if (invalido('nombre_usuario')) {
                <p class="error-campo">Escribe tu usuario.</p>
              }
            </div>

            <div>
              <label class="etiqueta !text-slate-300" for="password">Contraseña</label>
              <div class="relative">
                <input
                  id="password"
                  type="password"
                  class="campo !bg-slate-950 !border-slate-700 !text-white placeholder:text-slate-500 focus:!border-marca-500 focus:!ring-marca-500/20"
                  placeholder="••••••••"
                  formControlName="password"
                  autocomplete="current-password"
                  [class.campo-invalido]="invalido('password')"
                />
              </div>
              @if (invalido('password')) {
                <p class="error-campo">Escribe tu contraseña.</p>
              }
            </div>

            <div class="pt-2">
              <app-boton tipo="submit" tamano="grande" [anchoCompleto]="true" [cargando]="enviando()">
                Ingresar al Sistema
              </app-boton>
            </div>

            <!-- Accesos rápidos demo -->
            <div class="pt-4 border-t border-slate-800">
              <p class="text-[11px] font-bold text-slate-400 mb-2.5 text-center uppercase tracking-wider">
                Cuentas Demo para Pruebas
              </p>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  (click)="usarDemo('admin')"
                  class="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-marca-500 hover:bg-slate-800 hover:text-white transition"
                >
                  <span>👑</span> Admin
                </button>
                <button
                  type="button"
                  (click)="usarDemo('supervisor')"
                  class="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-marca-500 hover:bg-slate-800 hover:text-white transition"
                >
                  <span>📋</span> Supervisor
                </button>
                <button
                  type="button"
                  (click)="usarDemo('horno')"
                  class="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-marca-500 hover:bg-slate-800 hover:text-white transition"
                >
                  <span>♨️</span> Op. Horno
                </button>
                <button
                  type="button"
                  (click)="usarDemo('saborizado')"
                  class="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-marca-500 hover:bg-slate-800 hover:text-white transition"
                >
                  <span>◍</span> Op. Saborizado
                </button>
              </div>
            </div>
          </form>
        </div>

        <p class="mt-6 text-center text-xs text-slate-500 font-medium">
          Sistema interno de control de calidad y producción · Versión 2.0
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

  protected usarDemo(usuario: string): void {
    this.formulario.setValue({
      nombre_usuario: usuario,
      password: `${usuario}123`,
    });
    this.entrar();
  }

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
      error: () => this.enviando.set(false),
    });
  }
}

