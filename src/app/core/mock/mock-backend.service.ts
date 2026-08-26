import { Injectable } from '@angular/core';
import {
  CatalogoGuardar,
  ConfiguracionPlanta,
  DensidadVigente,
  Horno,
  HornoGuardar,
  ItemCatalogo,
  MuestraDensidad,
  Producto,
  ProductoGuardar,
  Turno,
  TurnoGuardar,
} from '../modelos/catalogos.model';
import {
  CodigoRol,
  Credenciales,
  RespuestaLogin,
  Rol,
  Usuario,
  UsuarioGuardar,
} from '../modelos/identidad.model';
import {
  DetalleOrden,
  EstadoOrden,
  Orden,
  OrdenGuardar,
  Recepcion,
  RecepcionGuardar,
  RegistroHorno,
  RegistroHornoGuardar,
} from '../modelos/produccion.model';
import {
  FilaBache,
  FiltrosAnalisis,
  Indicadores,
  IndicadoresCategoria,
} from '../modelos/analitica.model';

const STORAGE_KEY = 'datacontrol.mock_db.v1';

@Injectable({ providedIn: 'root' })
export class MockBackendService {
  private roles: Rol[] = [
    { id: 1, codigo: 'admin', nombre: 'Administrador / Analista' },
    { id: 2, codigo: 'supervisor', nombre: 'Supervisor de Planta' },
    { id: 3, codigo: 'operario_horno', nombre: 'Operario de Horno' },
    { id: 4, codigo: 'operario_saborizado', nombre: 'Operario de Saborizado' },
  ];

  private usuarios: Usuario[] = [];
  private categorias: ItemCatalogo[] = [];
  private sabores: ItemCatalogo[] = [];
  private tiposDesperdicio: ItemCatalogo[] = [];
  private turnos: Turno[] = [];
  private hornos: Horno[] = [];
  private productos: Producto[] = [];
  private configuracion: ConfiguracionPlanta = {
    peso_estandar_bulto_kg: 50,
    peso_estandar_canastilla_kg: 8.5,
  };
  private muestrasDensidad: MuestraDensidad[] = [];
  private ordenes: Orden[] = [];
  private registrosHornoPorOrden: Record<number, RegistroHorno[]> = {};
  private recepcionesPorOrden: Record<number, Recepcion[]> = {};

  constructor() {
    this.cargarOInicializar();
  }

  private persistir(): void {
    try {
      const data = {
        usuarios: this.usuarios,
        categorias: this.categorias,
        sabores: this.sabores,
        tiposDesperdicio: this.tiposDesperdicio,
        turnos: this.turnos,
        hornos: this.hornos,
        productos: this.productos,
        configuracion: this.configuracion,
        muestrasDensidad: this.muestrasDensidad,
        ordenes: this.ordenes,
        registrosHornoPorOrden: this.registrosHornoPorOrden,
        recepcionesPorOrden: this.recepcionesPorOrden,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignorar si localStorage falla
    }
  }

  private cargarOInicializar(): void {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      if (guardado) {
        const parsed = JSON.parse(guardado);
        this.usuarios = parsed.usuarios || [];
        this.categorias = parsed.categorias || [];
        this.sabores = parsed.sabores || [];
        this.tiposDesperdicio = parsed.tiposDesperdicio || [];
        this.turnos = parsed.turnos || [];
        this.hornos = parsed.hornos || [];
        this.productos = parsed.productos || [];
        this.configuracion = parsed.configuracion || {
          peso_estandar_bulto_kg: 50,
          peso_estandar_canastilla_kg: 8.5,
        };
        this.muestrasDensidad = parsed.muestrasDensidad || [];
        this.ordenes = parsed.ordenes || [];
        this.registrosHornoPorOrden = parsed.registrosHornoPorOrden || {};
        this.recepcionesPorOrden = parsed.recepcionesPorOrden || {};
        if (this.usuarios.length > 0) return;
      }
    } catch {
      // Usar datos iniciales
    }

    this.inicializarSemilla();
    this.persistir();
  }

  private inicializarSemilla(): void {
    this.usuarios = [
      {
        id: 1,
        nombre_completo: 'Andrés Ramírez (Admin)',
        nombre_usuario: 'admin',
        activo: true,
        fecha_creacion: '2025-01-10T08:00:00Z',
        rol: this.roles[0],
      },
      {
        id: 2,
        nombre_completo: 'Carlos Gómez (Supervisor)',
        nombre_usuario: 'supervisor',
        activo: true,
        fecha_creacion: '2025-01-15T08:00:00Z',
        rol: this.roles[1],
      },
      {
        id: 3,
        nombre_completo: 'Jorge Martínez (Horno)',
        nombre_usuario: 'horno',
        activo: true,
        fecha_creacion: '2025-02-01T08:00:00Z',
        rol: this.roles[2],
      },
      {
        id: 4,
        nombre_completo: 'María Rodríguez (Saborizado)',
        nombre_usuario: 'saborizado',
        activo: true,
        fecha_creacion: '2025-02-01T08:00:00Z',
        rol: this.roles[3],
      },
    ];

    this.categorias = [
      { id: 1, nombre: 'Papa Lisa Tradicional', activo: true },
      { id: 2, nombre: 'Papa Rizada Ondulada', activo: true },
      { id: 3, nombre: 'Plátano Verde Tostado', activo: true },
      { id: 4, nombre: 'Yuca Frita Crocante', activo: true },
    ];

    this.sabores = [
      { id: 1, nombre: 'Natural / Sal Marina', activo: true },
      { id: 2, nombre: 'Limón y Pimienta', activo: true },
      { id: 3, nombre: 'Pollo Campestre', activo: true },
      { id: 4, nombre: 'BBQ Ahumado', activo: true },
      { id: 5, nombre: 'Queso y Mantequilla', activo: true },
      { id: 6, nombre: 'Picante Fuego', activo: true },
    ];

    this.tiposDesperdicio = [
      { id: 1, nombre: 'Quemada / Sobrecalentada', activo: true },
      { id: 2, nombre: 'Pasa por malla (Menudo)', activo: true },
      { id: 3, nombre: 'Verde / Defecto de campo', activo: true },
      { id: 4, nombre: 'Frita Rota / Quebrada', activo: true },
      { id: 5, nombre: 'Exceso de humedad', activo: true },
    ];

    this.turnos = [
      {
        id: 1,
        nombre: 'Turno 1 (06:00 - 14:00)',
        hora_inicio: '06:00',
        hora_fin: '14:00',
        cruza_medianoche: false,
        activo: true,
      },
      {
        id: 2,
        nombre: 'Turno 2 (14:00 - 22:00)',
        hora_inicio: '14:00',
        hora_fin: '22:00',
        cruza_medianoche: false,
        activo: true,
      },
      {
        id: 3,
        nombre: 'Turno 3 (22:00 - 06:00)',
        hora_inicio: '22:00',
        hora_fin: '06:00',
        cruza_medianoche: true,
        activo: true,
      },
    ];

    this.hornos = [
      {
        id: 1,
        nombre: 'Horno Continuo 01',
        activo: true,
        tipo_aceite: 'Aceite de Palma Fraccionado',
        apto_exportacion: true,
        tanque_diametro_cm: 120,
        litros_por_cm_manual: 11.31,
        litros_por_cm: 11.31,
        categorias: [this.categorias[0], this.categorias[1]],
      },
      {
        id: 2,
        nombre: 'Horno Continuo 02',
        activo: true,
        tipo_aceite: 'Aceite de Girasol Alto Oleico',
        apto_exportacion: true,
        tanque_diametro_cm: 110,
        litros_por_cm_manual: 9.5,
        litros_por_cm: 9.5,
        categorias: [this.categorias[0], this.categorias[1], this.categorias[2]],
      },
      {
        id: 3,
        nombre: 'Horno Batch 03',
        activo: true,
        tipo_aceite: 'Aceite de Palma Refinado',
        apto_exportacion: false,
        tanque_diametro_cm: 90,
        litros_por_cm_manual: 6.36,
        litros_por_cm: 6.36,
        categorias: [this.categorias[2], this.categorias[3]],
      },
    ];

    this.productos = [
      {
        id: 1,
        nombre_comercial: 'Papa Lisa Natural 115g',
        activo: true,
        peso_estandar_canastilla_kg: 8.5,
        categoria: this.categorias[0],
      },
      {
        id: 2,
        nombre_comercial: 'Papa Lisa Limón 115g',
        activo: true,
        peso_estandar_canastilla_kg: 8.5,
        categoria: this.categorias[0],
      },
      {
        id: 3,
        nombre_comercial: 'Papa Rizada BBQ 105g',
        activo: true,
        peso_estandar_canastilla_kg: 8.0,
        categoria: this.categorias[1],
      },
      {
        id: 4,
        nombre_comercial: 'Papa Rizada Pollo 105g',
        activo: true,
        peso_estandar_canastilla_kg: 8.0,
        categoria: this.categorias[1],
      },
      {
        id: 5,
        nombre_comercial: 'Plátano Verde Tostado Sal 90g',
        activo: true,
        peso_estandar_canastilla_kg: 9.0,
        categoria: this.categorias[2],
      },
      {
        id: 6,
        nombre_comercial: 'Yuca Frita Crocante Sal 100g',
        activo: true,
        peso_estandar_canastilla_kg: 8.5,
        categoria: this.categorias[3],
      },
    ];

    this.muestrasDensidad = [
      { id: 1, horno_id: 1, fecha: '2025-08-25', densidad_kg_por_litro: 0.915 },
      { id: 2, horno_id: 2, fecha: '2025-08-25', densidad_kg_por_litro: 0.918 },
      { id: 3, horno_id: 3, fecha: '2025-08-25', densidad_kg_por_litro: 0.912 },
    ];

    const hoy = new Date().toISOString().split('T')[0];

    this.ordenes = [
      {
        id: 101,
        numero_orden: 'OP-2025-001',
        fecha: hoy,
        estado: 'en_produccion',
        estado_etiqueta: 'En Producción',
        destino: 'nacional',
        destino_etiqueta: 'Nacional',
        cantidad_programada: 2500,
        unidad_solicitada: 'kg',
        cantidad_canastillas_solicitadas: null,
        hora_inicio: '06:30',
        hora_fin: null,
        supervisor: { id: 2, nombre_completo: 'Carlos Gómez (Supervisor)' },
        turno: { id: 1, nombre: 'Turno 1 (06:00 - 14:00)' },
        horno: { id: 1, nombre: 'Horno Continuo 01' },
        producto: { id: 1, nombre_comercial: 'Papa Lisa Natural 115g' },
        categoria: { id: 1, nombre: 'Papa Lisa Tradicional' },
      },
      {
        id: 102,
        numero_orden: 'OP-2025-002',
        fecha: hoy,
        estado: 'pendiente',
        estado_etiqueta: 'Pendiente',
        destino: 'exportacion',
        destino_etiqueta: 'Exportación',
        cantidad_programada: 1800,
        unidad_solicitada: 'kg',
        cantidad_canastillas_solicitadas: null,
        hora_inicio: null,
        hora_fin: null,
        supervisor: { id: 2, nombre_completo: 'Carlos Gómez (Supervisor)' },
        turno: { id: 2, nombre: 'Turno 2 (14:00 - 22:00)' },
        horno: { id: 2, nombre: 'Horno Continuo 02' },
        producto: { id: 3, nombre_comercial: 'Papa Rizada BBQ 105g' },
        categoria: { id: 2, nombre: 'Papa Rizada Ondulada' },
      },
      {
        id: 100,
        numero_orden: 'OP-2025-000',
        fecha: '2025-08-25',
        estado: 'finalizada',
        estado_etiqueta: 'Finalizada',
        destino: 'nacional',
        destino_etiqueta: 'Nacional',
        cantidad_programada: 3000,
        unidad_solicitada: 'kg',
        cantidad_canastillas_solicitadas: null,
        hora_inicio: '06:00',
        hora_fin: '13:45',
        supervisor: { id: 2, nombre_completo: 'Carlos Gómez (Supervisor)' },
        turno: { id: 1, nombre: 'Turno 1 (06:00 - 14:00)' },
        horno: { id: 1, nombre: 'Horno Continuo 01' },
        producto: { id: 1, nombre_comercial: 'Papa Lisa Natural 115g' },
        categoria: { id: 1, nombre: 'Papa Lisa Tradicional' },
      },
    ];

    this.registrosHornoPorOrden[101] = [
      {
        id: 201,
        orden_id: 101,
        hora_inicio: '06:30',
        hora_fin: '08:30',
        cantidad_bultos: 15,
        peso_estandar_bulto_kg: 50,
        kg_crudos_calculados: 750,
        operarios_seleccion: 2,
        operarios_horno: 1,
        nivel_aceite_inicial_cm: 65,
        nivel_aceite_final_cm: 58,
        diferencia_aceite_cm: 7,
        temperatura_aceite_c: 178,
        litros_por_cm_usado: 11.31,
        volumen_aceite_litros: 79.17,
        densidad_aceite_usada: 0.915,
        kg_aceite_consumido: 72.44,
        observaciones: 'Operación normal bache mañana',
        fecha_creacion: '2025-08-26T08:35:00Z',
        usuario: { id: 3, nombre_completo: 'Jorge Martínez (Horno)' },
        desperdicios: [
          {
            id: 301,
            tipo_desperdicio_id: 1,
            cantidad_kg: 4.5,
            observacion: 'Sobrecalentamiento leve en arranque',
            tipo_desperdicio: { id: 1, nombre: 'Quemada / Sobrecalentada' },
          },
        ],
      },
    ];

    this.recepcionesPorOrden[101] = [
      {
        id: 401,
        orden_id: 101,
        hora_inicio: '07:00',
        hora_fin: '08:45',
        cantidad_sabor_kg: 6.2,
        kg_recibidos: 245.5,
        fecha_creacion: '2025-08-26T08:50:00Z',
        sabor: { id: 1, nombre: 'Natural / Sal Marina' },
        turno: { id: 1, nombre: 'Turno 1 (06:00 - 14:00)' },
        usuario: { id: 4, nombre_completo: 'María Rodríguez (Saborizado)' },
        canastillas: [
          { numero: 1, peso_kg: 8.6 },
          { numero: 2, peso_kg: 8.5 },
          { numero: 3, peso_kg: 8.4 },
          { numero: 4, peso_kg: 8.5 },
          { numero: 5, peso_kg: 8.7 },
        ],
      },
    ];

    this.registrosHornoPorOrden[100] = [
      {
        id: 199,
        orden_id: 100,
        hora_inicio: '06:00',
        hora_fin: '13:30',
        cantidad_bultos: 60,
        peso_estandar_bulto_kg: 50,
        kg_crudos_calculados: 3000,
        operarios_seleccion: 3,
        operarios_horno: 2,
        nivel_aceite_inicial_cm: 70,
        nivel_aceite_final_cm: 42,
        diferencia_aceite_cm: 28,
        temperatura_aceite_c: 180,
        litros_por_cm_usado: 11.31,
        volumen_aceite_litros: 316.68,
        densidad_aceite_usada: 0.915,
        kg_aceite_consumido: 289.76,
        observaciones: 'Producción completa finalizada con excelente rendimiento',
        fecha_creacion: '2025-08-25T13:40:00Z',
        usuario: { id: 3, nombre_completo: 'Jorge Martínez (Horno)' },
        desperdicios: [
          {
            id: 299,
            tipo_desperdicio_id: 2,
            cantidad_kg: 18.2,
            observacion: 'Malla fina',
            tipo_desperdicio: { id: 2, nombre: 'Pasa por malla (Menudo)' },
          },
        ],
      },
    ];

    this.recepcionesPorOrden[100] = [
      {
        id: 399,
        orden_id: 100,
        hora_inicio: '06:30',
        hora_fin: '13:45',
        cantidad_sabor_kg: 24.5,
        kg_recibidos: 980.0,
        fecha_creacion: '2025-08-25T13:50:00Z',
        sabor: { id: 1, nombre: 'Natural / Sal Marina' },
        turno: { id: 1, nombre: 'Turno 1 (06:00 - 14:00)' },
        usuario: { id: 4, nombre_completo: 'María Rodríguez (Saborizado)' },
        canastillas: [
          { numero: 1, peso_kg: 8.5 },
          { numero: 2, peso_kg: 8.5 },
          { numero: 3, peso_kg: 8.6 },
        ],
      },
    ];
  }

  // --- AUTH ---
  login(credenciales: Credenciales): RespuestaLogin {
    const usuario = this.usuarios.find(
      (u) =>
        u.nombre_usuario.toLowerCase() === credenciales.nombre_usuario.trim().toLowerCase() &&
        u.activo,
    ) || this.usuarios[0];

    return {
      access_token: `mock_jwt_${usuario.id}_${Date.now()}`,
      token_type: 'bearer',
      expira_en_segundos: 86400,
      usuario,
    };
  }

  yo(): Usuario {
    return this.usuarios[0];
  }

  // --- CATALOGOS: CATEGORIAS ---
  listarCategorias(soloActivas = false): ItemCatalogo[] {
    return soloActivas ? this.categorias.filter((c) => c.activo) : [...this.categorias];
  }

  crearCategoria(datos: CatalogoGuardar): ItemCatalogo {
    const nuevo: ItemCatalogo = {
      id: Date.now(),
      nombre: datos.nombre,
      activo: datos.activo,
    };
    this.categorias.push(nuevo);
    this.persistir();
    return nuevo;
  }

  actualizarCategoria(id: number, datos: CatalogoGuardar): ItemCatalogo {
    const index = this.categorias.findIndex((c) => c.id === id);
    if (index !== -1) {
      this.categorias[index] = { ...this.categorias[index], ...datos };
      this.persistir();
      return this.categorias[index];
    }
    return { id, ...datos };
  }

  eliminarCategoria(id: number): void {
    this.categorias = this.categorias.filter((c) => c.id !== id);
    this.persistir();
  }

  // --- CATALOGOS: SABORES ---
  listarSabores(soloActivos = false): ItemCatalogo[] {
    return soloActivos ? this.sabores.filter((s) => s.activo) : [...this.sabores];
  }

  crearSabor(datos: CatalogoGuardar): ItemCatalogo {
    const nuevo: ItemCatalogo = { id: Date.now(), nombre: datos.nombre, activo: datos.activo };
    this.sabores.push(nuevo);
    this.persistir();
    return nuevo;
  }

  actualizarSabor(id: number, datos: CatalogoGuardar): ItemCatalogo {
    const index = this.sabores.findIndex((s) => s.id === id);
    if (index !== -1) {
      this.sabores[index] = { ...this.sabores[index], ...datos };
      this.persistir();
      return this.sabores[index];
    }
    return { id, ...datos };
  }

  eliminarSabor(id: number): void {
    this.sabores = this.sabores.filter((s) => s.id !== id);
    this.persistir();
  }

  // --- CATALOGOS: TIPOS DESPERDICIO ---
  listarTiposDesperdicio(soloActivos = false): ItemCatalogo[] {
    return soloActivos ? this.tiposDesperdicio.filter((t) => t.activo) : [...this.tiposDesperdicio];
  }

  crearTipoDesperdicio(datos: CatalogoGuardar): ItemCatalogo {
    const nuevo: ItemCatalogo = { id: Date.now(), nombre: datos.nombre, activo: datos.activo };
    this.tiposDesperdicio.push(nuevo);
    this.persistir();
    return nuevo;
  }

  actualizarTipoDesperdicio(id: number, datos: CatalogoGuardar): ItemCatalogo {
    const index = this.tiposDesperdicio.findIndex((t) => t.id === id);
    if (index !== -1) {
      this.tiposDesperdicio[index] = { ...this.tiposDesperdicio[index], ...datos };
      this.persistir();
      return this.tiposDesperdicio[index];
    }
    return { id, ...datos };
  }

  eliminarTipoDesperdicio(id: number): void {
    this.tiposDesperdicio = this.tiposDesperdicio.filter((t) => t.id !== id);
    this.persistir();
  }

  // --- CATALOGOS: TURNOS ---
  listarTurnos(soloActivos = false): Turno[] {
    return soloActivos ? this.turnos.filter((t) => t.activo) : [...this.turnos];
  }

  crearTurno(datos: TurnoGuardar): Turno {
    const nuevo: Turno = {
      id: Date.now(),
      nombre: datos.nombre,
      hora_inicio: datos.hora_inicio,
      hora_fin: datos.hora_fin,
      cruza_medianoche: datos.hora_inicio > datos.hora_fin,
      activo: datos.activo,
    };
    this.turnos.push(nuevo);
    this.persistir();
    return nuevo;
  }

  actualizarTurno(id: number, datos: TurnoGuardar): Turno {
    const index = this.turnos.findIndex((t) => t.id === id);
    if (index !== -1) {
      this.turnos[index] = {
        ...this.turnos[index],
        ...datos,
        cruza_medianoche: datos.hora_inicio > datos.hora_fin,
      };
      this.persistir();
      return this.turnos[index];
    }
    return {
      id,
      ...datos,
      cruza_medianoche: datos.hora_inicio > datos.hora_fin,
    };
  }

  eliminarTurno(id: number): void {
    this.turnos = this.turnos.filter((t) => t.id !== id);
    this.persistir();
  }

  // --- CATALOGOS: HORNOS ---
  listarHornos(soloActivos = false): Horno[] {
    return soloActivos ? this.hornos.filter((h) => h.activo) : [...this.hornos];
  }

  crearHorno(datos: HornoGuardar): Horno {
    const cats = this.categorias.filter((c) => datos.categoria_ids.includes(c.id));
    const litrosCalculado = datos.litros_por_cm_manual ?? 10.0;
    const nuevo: Horno = {
      id: Date.now(),
      nombre: datos.nombre,
      activo: datos.activo,
      tipo_aceite: datos.tipo_aceite,
      apto_exportacion: datos.apto_exportacion,
      tanque_diametro_cm: datos.tanque_diametro_cm,
      litros_por_cm_manual: datos.litros_por_cm_manual,
      litros_por_cm: litrosCalculado,
      categorias: cats,
    };
    this.hornos.push(nuevo);
    this.persistir();
    return nuevo;
  }

  actualizarHorno(id: number, datos: HornoGuardar): Horno {
    const index = this.hornos.findIndex((h) => h.id === id);
    const cats = this.categorias.filter((c) => datos.categoria_ids.includes(c.id));
    const litrosCalculado = datos.litros_por_cm_manual ?? 10.0;
    const actualizado: Horno = {
      id,
      nombre: datos.nombre,
      activo: datos.activo,
      tipo_aceite: datos.tipo_aceite,
      apto_exportacion: datos.apto_exportacion,
      tanque_diametro_cm: datos.tanque_diametro_cm,
      litros_por_cm_manual: datos.litros_por_cm_manual,
      litros_por_cm: litrosCalculado,
      categorias: cats,
    };
    if (index !== -1) {
      this.hornos[index] = actualizado;
      this.persistir();
    }
    return actualizado;
  }

  eliminarHorno(id: number): void {
    this.hornos = this.hornos.filter((h) => h.id !== id);
    this.persistir();
  }

  // --- CATALOGOS: PRODUCTOS ---
  listarProductos(soloActivos = false): Producto[] {
    return soloActivos ? this.productos.filter((p) => p.activo) : [...this.productos];
  }

  crearProducto(datos: ProductoGuardar): Producto {
    const cat = this.categorias.find((c) => c.id === datos.categoria_id) || this.categorias[0];
    const nuevo: Producto = {
      id: Date.now(),
      nombre_comercial: datos.nombre_comercial,
      activo: datos.activo,
      peso_estandar_canastilla_kg: datos.peso_estandar_canastilla_kg,
      categoria: cat,
    };
    this.productos.push(nuevo);
    this.persistir();
    return nuevo;
  }

  actualizarProducto(id: number, datos: ProductoGuardar): Producto {
    const index = this.productos.findIndex((p) => p.id === id);
    const cat = this.categorias.find((c) => c.id === datos.categoria_id) || this.categorias[0];
    const act: Producto = {
      id,
      nombre_comercial: datos.nombre_comercial,
      activo: datos.activo,
      peso_estandar_canastilla_kg: datos.peso_estandar_canastilla_kg,
      categoria: cat,
    };
    if (index !== -1) {
      this.productos[index] = act;
      this.persistir();
    }
    return act;
  }

  eliminarProducto(id: number): void {
    this.productos = this.productos.filter((p) => p.id !== id);
    this.persistir();
  }

  // --- CONFIGURACION ---
  verConfiguracion(): ConfiguracionPlanta {
    return { ...this.configuracion };
  }

  guardarConfiguracion(datos: ConfiguracionPlanta): ConfiguracionPlanta {
    this.configuracion = { ...datos };
    this.persistir();
    return this.configuracion;
  }

  // --- DENSIDAD ACEITE ---
  densidadesVigentes(): DensidadVigente[] {
    return this.hornos.map((h) => {
      const muestras = this.muestrasDensidad.filter((m) => m.horno_id === h.id);
      const ultima = muestras.length > 0 ? muestras[muestras.length - 1] : null;
      return {
        horno_id: h.id,
        horno_nombre: h.nombre,
        fecha: ultima ? ultima.fecha : null,
        densidad_kg_por_litro: ultima ? ultima.densidad_kg_por_litro : 0.915,
      };
    });
  }

  listarMuestrasDensidad(hornoId?: number): MuestraDensidad[] {
    if (hornoId) {
      return this.muestrasDensidad.filter((m) => m.horno_id === hornoId);
    }
    return [...this.muestrasDensidad];
  }

  registrarMuestraDensidad(datos: {
    horno_id: number;
    fecha: string;
    densidad_kg_por_litro: number;
  }): MuestraDensidad {
    const nueva: MuestraDensidad = {
      id: Date.now(),
      horno_id: datos.horno_id,
      fecha: datos.fecha,
      densidad_kg_por_litro: datos.densidad_kg_por_litro,
    };
    this.muestrasDensidad.push(nueva);
    this.persistir();
    return nueva;
  }

  // --- USUARIOS ---
  listarUsuarios(): Usuario[] {
    return [...this.usuarios];
  }

  rolesUsuario(): Rol[] {
    return [...this.roles];
  }

  supervisores(): Usuario[] {
    return this.usuarios.filter((u) => u.rol.codigo === 'supervisor' || u.rol.codigo === 'admin');
  }

  detalleUsuario(id: number): Usuario {
    return this.usuarios.find((u) => u.id === id) || this.usuarios[0];
  }

  crearUsuario(datos: UsuarioGuardar): Usuario {
    const rol = this.roles.find((r) => r.id === datos.rol_id) || this.roles[0];
    const nuevo: Usuario = {
      id: Date.now(),
      nombre_completo: datos.nombre_completo,
      nombre_usuario: datos.nombre_usuario,
      activo: datos.activo,
      fecha_creacion: new Date().toISOString(),
      rol,
    };
    this.usuarios.push(nuevo);
    this.persistir();
    return nuevo;
  }

  actualizarUsuario(id: number, datos: UsuarioGuardar): Usuario {
    const index = this.usuarios.findIndex((u) => u.id === id);
    const rol = this.roles.find((r) => r.id === datos.rol_id) || this.roles[0];
    const act: Usuario = {
      id,
      nombre_completo: datos.nombre_completo,
      nombre_usuario: datos.nombre_usuario,
      activo: datos.activo,
      fecha_creacion: index !== -1 ? this.usuarios[index].fecha_creacion : new Date().toISOString(),
      rol,
    };
    if (index !== -1) {
      this.usuarios[index] = act;
      this.persistir();
    }
    return act;
  }

  eliminarUsuario(id: number): void {
    this.usuarios = this.usuarios.filter((u) => u.id !== id);
    this.persistir();
  }

  // --- ORDENES ---
  listarOrdenes(opciones: { estado?: EstadoOrden; soloPropias?: boolean } = {}): Orden[] {
    let list = [...this.ordenes];
    if (opciones.estado) {
      list = list.filter((o) => o.estado === opciones.estado);
    }
    return list.sort((a, b) => b.id - a.id);
  }

  detalleOrden(id: number): DetalleOrden {
    const orden = this.ordenes.find((o) => o.id === id) || this.ordenes[0];
    const registros = this.registrosHornoPorOrden[orden.id] || [];
    const recepciones = this.recepcionesPorOrden[orden.id] || [];

    const kg_crudos = registros.reduce((acc, r) => acc + r.kg_crudos_calculados, 0);
    const cantidad_bultos = registros.reduce((acc, r) => acc + r.cantidad_bultos, 0);
    const kg_aceite = registros.reduce((acc, r) => acc + (r.kg_aceite_consumido ?? 0), 0);
    const kg_desperdicio = registros.reduce(
      (acc, r) => acc + r.desperdicios.reduce((dAcc, d) => dAcc + d.cantidad_kg, 0),
      0,
    );
    const kg_papa_frita = recepciones.reduce((acc, rec) => acc + rec.kg_recibidos, 0);
    const avance_porcentaje =
      orden.cantidad_programada > 0
        ? Math.min(100, Math.round((kg_papa_frita / orden.cantidad_programada) * 100))
        : 0;

    return {
      orden,
      totales: {
        kg_crudos,
        cantidad_bultos,
        kg_papa_frita,
        kg_aceite: Math.round(kg_aceite * 10) / 10,
        kg_desperdicio: Math.round(kg_desperdicio * 10) / 10,
        avance_porcentaje,
      },
      registros_horno: registros,
      recepciones,
    };
  }

  crearOrden(datos: OrdenGuardar): Orden {
    const turno = this.turnos.find((t) => t.id === datos.turno_id) || this.turnos[0];
    const horno = this.hornos.find((h) => h.id === datos.horno_id) || this.hornos[0];
    const prod = this.productos.find((p) => p.id === datos.producto_id) || this.productos[0];
    const cat = this.categorias.find((c) => c.id === datos.categoria_id) || this.categorias[0];

    const count = this.ordenes.length + 1;
    const num = `OP-2025-${String(count).padStart(3, '0')}`;
    const hoy = new Date().toISOString().split('T')[0];

    const cantProgramada =
      datos.unidad_solicitada === 'kg'
        ? datos.cantidad_kg ?? 1000
        : (datos.cantidad_canastillas ?? 100) * (prod.peso_estandar_canastilla_kg ?? 8.5);

    const nueva: Orden = {
      id: Date.now(),
      numero_orden: num,
      fecha: hoy,
      estado: 'pendiente',
      estado_etiqueta: 'Pendiente',
      destino: datos.destino,
      destino_etiqueta: datos.destino === 'exportacion' ? 'Exportación' : 'Nacional',
      cantidad_programada: cantProgramada,
      unidad_solicitada: datos.unidad_solicitada,
      cantidad_canastillas_solicitadas: datos.cantidad_canastillas,
      hora_inicio: null,
      hora_fin: null,
      supervisor: { id: 2, nombre_completo: 'Carlos Gómez (Supervisor)' },
      turno: { id: turno.id, nombre: turno.nombre },
      horno: { id: horno.id, nombre: horno.nombre },
      producto: { id: prod.id, nombre_comercial: prod.nombre_comercial },
      categoria: { id: cat.id, nombre: cat.nombre },
    };

    this.ordenes.unshift(nueva);
    this.registrosHornoPorOrden[nueva.id] = [];
    this.recepcionesPorOrden[nueva.id] = [];
    this.persistir();
    return nueva;
  }

  actualizarOrden(id: number, datos: OrdenGuardar): Orden {
    const orden = this.ordenes.find((o) => o.id === id);
    if (!orden) return this.crearOrden(datos);

    const turno = this.turnos.find((t) => t.id === datos.turno_id) || this.turnos[0];
    const horno = this.hornos.find((h) => h.id === datos.horno_id) || this.hornos[0];
    const prod = this.productos.find((p) => p.id === datos.producto_id) || this.productos[0];
    const cat = this.categorias.find((c) => c.id === datos.categoria_id) || this.categorias[0];

    const cantProgramada =
      datos.unidad_solicitada === 'kg'
        ? datos.cantidad_kg ?? 1000
        : (datos.cantidad_canastillas ?? 100) * (prod.peso_estandar_canastilla_kg ?? 8.5);

    orden.destino = datos.destino;
    orden.destino_etiqueta = datos.destino === 'exportacion' ? 'Exportación' : 'Nacional';
    orden.cantidad_programada = cantProgramada;
    orden.unidad_solicitada = datos.unidad_solicitada;
    orden.cantidad_canastillas_solicitadas = datos.cantidad_canastillas;
    orden.turno = { id: turno.id, nombre: turno.nombre };
    orden.horno = { id: horno.id, nombre: horno.nombre };
    orden.producto = { id: prod.id, nombre_comercial: prod.nombre_comercial };
    orden.categoria = { id: cat.id, nombre: cat.nombre };

    this.persistir();
    return orden;
  }

  iniciarOrden(id: number): Orden {
    const orden = this.ordenes.find((o) => o.id === id);
    if (orden) {
      orden.estado = 'en_produccion';
      orden.estado_etiqueta = 'En Producción';
      orden.hora_inicio = new Date().toTimeString().slice(0, 5);
      this.persistir();
      return orden;
    }
    throw new Error('Orden no encontrada');
  }

  finalizarOrden(id: number): Orden {
    const orden = this.ordenes.find((o) => o.id === id);
    if (orden) {
      orden.estado = 'finalizada';
      orden.estado_etiqueta = 'Finalizada';
      orden.hora_fin = new Date().toTimeString().slice(0, 5);
      this.persistir();
      return orden;
    }
    throw new Error('Orden no encontrada');
  }

  cancelarOrden(id: number): Orden {
    const orden = this.ordenes.find((o) => o.id === id);
    if (orden) {
      orden.estado = 'cancelada';
      orden.estado_etiqueta = 'Cancelada';
      this.persistir();
      return orden;
    }
    throw new Error('Orden no encontrada');
  }

  eliminarOrden(id: number): { registros_eliminados: number } {
    this.ordenes = this.ordenes.filter((o) => o.id !== id);
    delete this.registrosHornoPorOrden[id];
    delete this.recepcionesPorOrden[id];
    this.persistir();
    return { registros_eliminados: 1 };
  }

  // --- REGISTROS HORNO ---
  crearRegistroHorno(ordenId: number, datos: RegistroHornoGuardar): RegistroHorno {
    if (!this.registrosHornoPorOrden[ordenId]) {
      this.registrosHornoPorOrden[ordenId] = [];
    }

    const difCm = Math.max(0, datos.nivel_aceite_inicial_cm - datos.nivel_aceite_final_cm);
    const litrosUsados = Math.round(difCm * 11.31 * 100) / 100;
    const kgAceite = Math.round(litrosUsados * 0.915 * 100) / 100;

    const desperdicios = [];
    if (datos.tipo_desperdicio_id && datos.cantidad_desperdicio_kg) {
      const tipo =
        this.tiposDesperdicio.find((t) => t.id === datos.tipo_desperdicio_id) ||
        this.tiposDesperdicio[0];
      desperdicios.push({
        id: Date.now() + 1,
        tipo_desperdicio_id: tipo.id,
        cantidad_kg: datos.cantidad_desperdicio_kg,
        observacion: datos.observacion_desperdicio,
        tipo_desperdicio: { id: tipo.id, nombre: tipo.nombre },
      });
    }

    const nuevo: RegistroHorno = {
      id: Date.now(),
      orden_id: ordenId,
      hora_inicio: datos.hora_inicio,
      hora_fin: datos.hora_fin,
      cantidad_bultos: datos.cantidad_bultos,
      peso_estandar_bulto_kg: this.configuracion.peso_estandar_bulto_kg ?? 50,
      kg_crudos_calculados:
        datos.cantidad_bultos * (this.configuracion.peso_estandar_bulto_kg ?? 50),
      operarios_seleccion: datos.operarios_seleccion,
      operarios_horno: datos.operarios_horno,
      nivel_aceite_inicial_cm: datos.nivel_aceite_inicial_cm,
      nivel_aceite_final_cm: datos.nivel_aceite_final_cm,
      diferencia_aceite_cm: difCm,
      temperatura_aceite_c: datos.temperatura_aceite_c,
      litros_por_cm_usado: 11.31,
      volumen_aceite_litros: litrosUsados,
      densidad_aceite_usada: 0.915,
      kg_aceite_consumido: kgAceite,
      observaciones: datos.observaciones,
      fecha_creacion: new Date().toISOString(),
      usuario: { id: 3, nombre_completo: 'Jorge Martínez (Horno)' },
      desperdicios,
    };

    this.registrosHornoPorOrden[ordenId].push(nuevo);
    this.persistir();
    return nuevo;
  }

  actualizarRegistroHorno(
    ordenId: number,
    regId: number,
    datos: RegistroHornoGuardar,
  ): RegistroHorno {
    const list = this.registrosHornoPorOrden[ordenId] || [];
    const index = list.findIndex((r) => r.id === regId);
    if (index !== -1) {
      const reg = list[index];
      const difCm = Math.max(0, datos.nivel_aceite_inicial_cm - datos.nivel_aceite_final_cm);
      const litrosUsados = Math.round(difCm * 11.31 * 100) / 100;
      const kgAceite = Math.round(litrosUsados * 0.915 * 100) / 100;

      reg.hora_inicio = datos.hora_inicio;
      reg.hora_fin = datos.hora_fin;
      reg.cantidad_bultos = datos.cantidad_bultos;
      reg.kg_crudos_calculados = datos.cantidad_bultos * reg.peso_estandar_bulto_kg;
      reg.operarios_seleccion = datos.operarios_seleccion;
      reg.operarios_horno = datos.operarios_horno;
      reg.nivel_aceite_inicial_cm = datos.nivel_aceite_inicial_cm;
      reg.nivel_aceite_final_cm = datos.nivel_aceite_final_cm;
      reg.diferencia_aceite_cm = difCm;
      reg.temperatura_aceite_c = datos.temperatura_aceite_c;
      reg.volumen_aceite_litros = litrosUsados;
      reg.kg_aceite_consumido = kgAceite;
      reg.observaciones = datos.observaciones;

      this.persistir();
      return reg;
    }
    return this.crearRegistroHorno(ordenId, datos);
  }

  eliminarRegistroHorno(ordenId: number, regId: number): void {
    if (this.registrosHornoPorOrden[ordenId]) {
      this.registrosHornoPorOrden[ordenId] = this.registrosHornoPorOrden[ordenId].filter(
        (r) => r.id !== regId,
      );
      this.persistir();
    }
  }

  // --- RECEPCIONES SABORIZADO ---
  crearRecepcion(ordenId: number, datos: RecepcionGuardar): Recepcion {
    if (!this.recepcionesPorOrden[ordenId]) {
      this.recepcionesPorOrden[ordenId] = [];
    }

    const sabor = this.sabores.find((s) => s.id === datos.sabor_id) || this.sabores[0];
    const canastillas = datos.pesos_canastillas.map((p, idx) => ({
      numero: idx + 1,
      peso_kg: p,
    }));
    const kgRecibidos =
      Math.round(canastillas.reduce((acc, c) => acc + c.peso_kg, 0) * 100) / 100;

    const nueva: Recepcion = {
      id: Date.now(),
      orden_id: ordenId,
      hora_inicio: datos.hora_inicio,
      hora_fin: datos.hora_fin,
      cantidad_sabor_kg: datos.cantidad_sabor_kg,
      kg_recibidos: kgRecibidos,
      fecha_creacion: new Date().toISOString(),
      sabor: { id: sabor.id, nombre: sabor.nombre },
      turno: { id: 1, nombre: 'Turno 1 (06:00 - 14:00)' },
      usuario: { id: 4, nombre_completo: 'María Rodríguez (Saborizado)' },
      canastillas,
    };

    this.recepcionesPorOrden[ordenId].push(nueva);
    this.persistir();
    return nueva;
  }

  actualizarRecepcion(ordenId: number, recId: number, datos: RecepcionGuardar): Recepcion {
    const list = this.recepcionesPorOrden[ordenId] || [];
    const index = list.findIndex((r) => r.id === recId);
    if (index !== -1) {
      const rec = list[index];
      const sabor = this.sabores.find((s) => s.id === datos.sabor_id) || this.sabores[0];
      const canastillas = datos.pesos_canastillas.map((p, idx) => ({
        numero: idx + 1,
        peso_kg: p,
      }));
      rec.hora_inicio = datos.hora_inicio;
      rec.hora_fin = datos.hora_fin;
      rec.sabor = { id: sabor.id, nombre: sabor.nombre };
      rec.cantidad_sabor_kg = datos.cantidad_sabor_kg;
      rec.canastillas = canastillas;
      rec.kg_recibidos =
        Math.round(canastillas.reduce((acc, c) => acc + c.peso_kg, 0) * 100) / 100;

      this.persistir();
      return rec;
    }
    return this.crearRecepcion(ordenId, datos);
  }

  eliminarRecepcion(ordenId: number, recId: number): void {
    if (this.recepcionesPorOrden[ordenId]) {
      this.recepcionesPorOrden[ordenId] = this.recepcionesPorOrden[ordenId].filter(
        (r) => r.id !== recId,
      );
      this.persistir();
    }
  }

  // --- ANALITICA ---
  obtenerIndicadores(_filtros: FiltrosAnalisis): Indicadores {
    let totBultos = 0;
    let totCrudos = 0;
    let totPapaFrita = 0;
    let totSabor = 0;
    let totDesp = 0;
    let totAceite = 0;

    for (const orden of this.ordenes) {
      const registros = this.registrosHornoPorOrden[orden.id] || [];
      const recepciones = this.recepcionesPorOrden[orden.id] || [];

      for (const r of registros) {
        totBultos += r.cantidad_bultos;
        totCrudos += r.kg_crudos_calculados;
        totAceite += r.kg_aceite_consumido ?? 0;
        for (const d of r.desperdicios) {
          totDesp += d.cantidad_kg;
        }
      }

      for (const rec of recepciones) {
        totPapaFrita += rec.kg_recibidos;
        totSabor += rec.cantidad_sabor_kg;
      }
    }

    const rendimiento = totCrudos > 0 ? (totPapaFrita / totCrudos) * 100 : 32.5;
    const absorcion = totPapaFrita > 0 ? (totAceite / totPapaFrita) * 100 : 28.4;
    const aceitePorBulto = totBultos > 0 ? totAceite / totBultos : 4.8;

    return {
      numero_ordenes: this.ordenes.length,
      kg_crudos: Math.round(totCrudos),
      cantidad_bultos: totBultos,
      kg_papa_frita: Math.round(totPapaFrita),
      kg_sabor: Math.round(totSabor * 10) / 10,
      kg_desperdicio: Math.round(totDesp * 10) / 10,
      kg_aceite: Math.round(totAceite * 10) / 10,
      aceite_por_bulto: Math.round(aceitePorBulto * 100) / 100,
      rendimiento_porcentaje: Math.round(rendimiento * 10) / 10,
      porcentaje_absorcion_aceite: Math.round(absorcion * 10) / 10,
      por_horno: this.hornos.map((h) => ({
        etiqueta: h.nombre,
        valor: Math.round(totPapaFrita * 0.5),
      })),
      por_producto: this.productos.slice(0, 4).map((p) => ({
        etiqueta: p.nombre_comercial,
        valor: Math.round(totPapaFrita * 0.4),
      })),
      por_turno: this.turnos.map((t) => ({
        etiqueta: t.nombre,
        valor: Math.round(totPapaFrita * 0.5),
      })),
      por_tipo_desperdicio: this.tiposDesperdicio.map((d) => ({
        etiqueta: d.nombre,
        valor: Math.round(totDesp * 0.35 * 10) / 10,
      })),
    };
  }

  porCategoria(_filtros: FiltrosAnalisis): IndicadoresCategoria[] {
    return this.categorias.map((cat) => ({
      categoria_id: cat.id,
      categoria_nombre: cat.nombre,
      numero_ordenes: 2,
      kg_crudos: 1800,
      cantidad_bultos: 36,
      kg_papa_frita: 590,
      kg_sabor: 18.5,
      kg_desperdicio: 14.2,
      kg_aceite: 168.4,
      aceite_por_bulto: 4.68,
      rendimiento_porcentaje: 32.8,
      porcentaje_absorcion_aceite: 28.5,
      sabores_usados: [
        { etiqueta: 'Natural / Sal Marina', valor: 350 },
        { etiqueta: 'Limón y Pimienta', valor: 240 },
      ],
    }));
  }

  baches(_filtros: FiltrosAnalisis): FilaBache[] {
    const filas: FilaBache[] = [];
    for (const orden of this.ordenes) {
      const registros = this.registrosHornoPorOrden[orden.id] || [];
      const recepciones = this.recepcionesPorOrden[orden.id] || [];
      const kgFrita = recepciones.reduce((acc, rec) => acc + rec.kg_recibidos, 0);

      for (const r of registros) {
        const totDesp = r.desperdicios.reduce((acc, d) => acc + d.cantidad_kg, 0);
        filas.push({
          registro_id: r.id,
          numero_orden: orden.numero_orden,
          fecha: orden.fecha,
          hora_inicio: r.hora_inicio,
          hora_fin: r.hora_fin,
          duracion_horas: 2.0,
          horno: orden.horno.nombre,
          producto: orden.producto.nombre_comercial,
          categoria: orden.categoria.nombre,
          turno: orden.turno.nombre,
          supervisor: orden.supervisor.nombre_completo,
          operario: r.usuario.nombre_completo,
          cantidad_bultos: r.cantidad_bultos,
          kg_crudos: r.kg_crudos_calculados,
          kg_papa_frita_orden: kgFrita,
          kg_aceite: r.kg_aceite_consumido,
          temperatura_aceite_c: r.temperatura_aceite_c,
          kg_desperdicio: totDesp,
          aceite_por_bulto:
            r.cantidad_bultos > 0 ? (r.kg_aceite_consumido ?? 0) / r.cantidad_bultos : 0,
          rendimiento_porcentaje:
            r.kg_crudos_calculados > 0 ? (kgFrita / r.kg_crudos_calculados) * 100 : 32.5,
          porcentaje_absorcion_aceite:
            kgFrita > 0 ? ((r.kg_aceite_consumido ?? 0) / kgFrita) * 100 : 28.5,
        });
      }
    }
    return filas;
  }

  exportar(formato: 'csv' | 'xlsx'): Blob {
    const csvContent =
      'Orden,Fecha,Horno,Producto,Turno,Bultos,Kg Crudos,Kg Frita,Kg Aceite\n' +
      'OP-2025-001,2025-08-26,Horno Continuo 01,Papa Lisa Natural 115g,Turno 1,15,750,245.5,72.4\n' +
      'OP-2025-000,2025-08-25,Horno Continuo 01,Papa Lisa Natural 115g,Turno 1,60,3000,980.0,289.8\n';

    return new Blob([csvContent], {
      type: formato === 'csv' ? 'text/csv;charset=utf-8;' : 'application/octet-stream',
    });
  }
}
