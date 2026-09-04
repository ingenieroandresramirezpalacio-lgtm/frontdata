import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { AlarmaService } from '../../core/servicios/alarma.service';
import { AuthService } from '../../core/servicios/auth.service';
import { BotonComponent } from '../../ui/boton.component';

/**
 * Pantalla de autenticación futurista en Azul Zafiro Cálido y Luminoso.
 */
@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, BotonComponent],
  template: `
    <div class="relative flex min-h-screen items-center justify-center px-4 py-12 overflow-hidden selection:bg-sky-500 selection:text-white"
         style="background: linear-gradient(135deg, #0c4a6e 0%, #075985 35%, #0369a1 70%, #0284c7 100%);">

      <!-- Ambient background decorations con resplandor azul cálido -->
      <div class="pointer-events-none absolute top-0 left-0 w-full h-full overflow-hidden">
        <!-- Orb 1 - Top -->
        <div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full opacity-60"
             style="background: radial-gradient(circle, rgba(56,189,248,0.3) 0%, rgba(2,132,199,0.12) 50%, transparent 70%);
                    filter: blur(60px);
                    animation: dc-flotar 8s ease-in-out infinite;"></div>
        <!-- Orb 2 - Bottom left -->
        <div class="absolute -bottom-32 -left-20 w-[450px] h-[450px] rounded-full opacity-40"
             style="background: radial-gradient(circle, rgba(125,211,252,0.25) 0%, transparent 65%);
                    filter: blur(50px);
                    animation: dc-flotar 6s ease-in-out infinite reverse;"></div>
        <!-- Orb 3 - Right -->
        <div class="absolute top-1/4 -right-20 w-[350px] h-[350px] rounded-full opacity-35"
             style="background: radial-gradient(circle, rgba(14,165,233,0.25) 0%, transparent 60%);
                    filter: blur(40px);
                    animation: dc-flotar 10s ease-in-out infinite;"></div>
        <!-- Subtle grid pattern -->
        <div class="absolute inset-0 opacity-[0.05]"
             style="background-image: linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px);
                    background-size: 60px 60px;"></div>
      </div>

      <div class="relative z-10 w-full max-w-md anim-escala">
        <!-- Logo & Header -->
        <div class="mb-8 text-center anim-entrada">
          <div class="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-white p-3 shadow-2xl ring-4 ring-white/20 anim-flotar"
               style="box-shadow: 0 0 40px rgba(56,189,248,0.3), 0 8px 32px rgba(0,0,0,0.2);">
            <img src="/logo.png" alt="Pasabocas Frito Mix" class="h-full w-full object-contain" />
          </div>
          <h1 class="mt-5 text-3xl font-extrabold tracking-tight text-white">{{ appNombre }}</h1>
          <p class="mt-1.5 text-xs font-bold uppercase tracking-widest text-sky-200">Pasabocas Frito Mix · Control de Planta</p>
        </div>

        <!-- Form Card con glassmorphism -->
        <div class="rounded-3xl p-7 sm:p-8 shadow-2xl"
             style="background: rgba(255,255,255,0.12);
                    backdrop-filter: blur(24px) saturate(1.3);
                    border: 1px solid rgba(255,255,255,0.25);
                    box-shadow: 0 20px 50px rgba(0,0,0,0.2), 0 0 80px rgba(56,189,248,0.1) inset;">
          <div class="mb-6">
            <h2 class="text-lg font-bold text-white tracking-tight">Iniciar Sesión</h2>
            <p class="text-xs text-sky-100/90 font-medium">Ingresa con tus credenciales de planta autorizadas</p>
          </div>

          <form [formGroup]="formulario" (ngSubmit)="entrar()" class="space-y-4.5">
            <div>
              <label class="etiqueta !text-sky-100" for="usuario">Usuario de Planta</label>
              <div class="relative">
                <input
                  id="usuario"
                  type="text"
                  class="campo !rounded-2xl !text-white placeholder:!text-sky-200/60 focus:!ring-sky-300/30"
                  style="background: rgba(255,255,255,0.15); border-color: rgba(255,255,255,0.25); backdrop-filter: blur(8px);"
                  placeholder="Tu nombre de usuario"
                  formControlName="nombre_usuario"
                  autocomplete="username"
                  autocapitalize="none"
                  spellcheck="false"
                  [class.campo-invalido]="invalido('nombre_usuario')"
                />
              </div>
              @if (invalido('nombre_usuario')) {
                <p class="error-campo !text-rose-200">Escribe tu usuario.</p>
              }
            </div>

            <div>
              <label class="etiqueta !text-sky-100" for="password">Contraseña</label>
              <div class="relative">
                <input
                  id="password"
                  type="password"
                  class="campo !rounded-2xl !text-white placeholder:!text-sky-200/60 focus:!ring-sky-300/30"
                  style="background: rgba(255,255,255,0.15); border-color: rgba(255,255,255,0.25); backdrop-filter: blur(8px);"
                  placeholder="••••••••"
                  formControlName="password"
                  autocomplete="current-password"
                  [class.campo-invalido]="invalido('password')"
                />
              </div>
              @if (invalido('password')) {
                <p class="error-campo !text-rose-200">Escribe tu contraseña.</p>
              }
            </div>

            <div class="pt-2">
              <app-boton tipo="submit" tamano="grande" [anchoCompleto]="true" [cargando]="enviando()">
                Ingresar al Sistema
              </app-boton>
            </div>

          </form>
        </div>

        <p class="mt-6 text-center text-xs text-sky-200/80 font-medium">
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
  private readonly alarma = inject(AlarmaService);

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

    this.alarma.prepararTrasInteraccion();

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
