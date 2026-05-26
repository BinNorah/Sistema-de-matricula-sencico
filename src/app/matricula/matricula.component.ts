import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CursoService, Curso } from '../services/curso.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-matricula',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule],
  templateUrl: './matricula.component.html',
  styleUrl: './matricula.component.css'
})
export class MatriculaComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private cursoService = inject(CursoService);
  
  pasoActual: number = 1;
  fotoSeleccionada: string | ArrayBuffer | null = null;
  nombreArchivoDni: string = '';
  
  precioMatricula: string = '0.00';
  precioMensualidad: string = '0.00';
  totalPagar: string = '0.00';
  
  cursoPreSeleccionado: boolean = false;
  fechaReferencia: number = Date.now();
  
  cursosDisponibles: Curso[] = [];
  sedesDisponibles: string[] = [];
  turnosDisponibles: string[] = [];
  entornosDisponibles: string[] = ['Presencial', 'Virtual'];
  
  // Todas las sedes disponibles por modalidad
  sedesPresenciales: string[] = ['Sede Lima Centro', 'Sede Callao', 'Sede Norte', 'Sede Sur'];
  sedesVirtuales: string[] = ['Plataforma Online Virtual'];
  
  ubicacionesPorSede: { [key: string]: { departamento: string, provincia: string, distrito: string } } = {
    'Sede Lima Centro': { departamento: 'Lima', provincia: 'Lima', distrito: 'San Isidro' },
    'Sede Callao': { departamento: 'Callao', provincia: 'Callao', distrito: 'Bellavista' },
    'Sede Norte': { departamento: 'Lima', provincia: 'Lima', distrito: 'Los Olivos' },
    'Sede Sur': { departamento: 'Lima', provincia: 'Lima', distrito: 'San Juan de Miraflores' },
    'Plataforma Online Virtual': { departamento: 'Virtual', provincia: 'Virtual', distrito: 'Virtual' }
  };
  
  departamentosDisponibles: string[] = ['Lima', 'Callao'];
  
  provinciasPorDepartamento: { [key: string]: string[] } = {
    'Lima': ['Lima'],
    'Callao': ['Callao']
  };
  
  distritosPorProvincia: { [key: string]: string[] } = {
    'Lima': ['San Isidro', 'Los Olivos', 'San Juan de Miraflores'],
    'Callao': ['Bellavista']
  };
  
  provinciasFiltradas: string[] = [];
  distritosFiltrados: string[] = [];
  
  mostrarPasarelaPago: boolean = false;
  metodoPagoSeleccionado: string = '';
  datosTarjeta = {
    numero: '',
    nombre: '',
    expiracion: '',
    cvv: ''
  };
  ticketGenerado: any = null;
  mostrarTicket: boolean = false;

  matriculaForm: FormGroup = this.fb.group({
    datosPersonales: this.fb.group({
      tipoDocumento: ['', Validators.required],
      numeroDocumento: ['', Validators.required],
      apellidoPaterno: ['', Validators.required],
      apellidoMaterno: ['', Validators.required],
      nombres: ['', Validators.required],
      segundoNombre: [''],
      estadoCivil: ['', Validators.required],
      sexo: ['', Validators.required],
      fechaNacimiento: ['', Validators.required],
      telefonoCasa: [''],
      direccion: ['', Validators.required],
      departamento: ['', Validators.required],
      provincia: ['', Validators.required],
      distrito: ['', Validators.required],
      celular: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      confirmarCorreo: ['', [Validators.required, Validators.email]]
    }, { validators: this.validarCorreosIguales }),
    datosComplementarios: this.fb.group({
      nombreColegio: ['', Validators.required],
      tipoColegio: ['', Validators.required],
      añoEgreso: ['', Validators.required],
      carreraVirtual: ['', Validators.required],
      entornoEstudio: ['', Validators.required],
      sedeInstitucional: ['', Validators.required],
      turnoDisponible: ['', Validators.required],
      discapacidad: ['No'],
      archivoDni: [null]
    }),
    encuesta: this.fb.group({ 
      comoSeInformo: ['', Validators.required] 
    }),
    declaraciones: this.fb.group({
      aceptoTerminos: [false, Validators.requiredTrue]
    }),
    pago: this.fb.group({ 
      metodoPago: ['', Validators.required] 
    })
  });

  validarCorreosIguales(group: FormGroup) {
    const correo = group.get('correo')?.value;
    const confirmarCorreo = group.get('confirmarCorreo')?.value;
    return correo === confirmarCorreo ? null : { correosNoCoinciden: true };
  }

  ngOnInit() {
    this.cursosDisponibles = this.cursoService.getCursos();
    
    const curso = this.cursoService.getCurso();
    if (curso) {
      this.autocompletarDatosCurso(curso);
    }
    
    // Inicializar sedes según modalidad actual
    this.actualizarSedesPorEntorno(this.matriculaForm.get('datosComplementarios.entornoEstudio')?.value);
    
    this.matriculaForm.get('datosPersonales.departamento')?.valueChanges.subscribe(depto => {
      this.provinciasFiltradas = this.provinciasPorDepartamento[depto] || [];
      this.matriculaForm.get('datosPersonales.provincia')?.setValue('');
      this.matriculaForm.get('datosPersonales.distrito')?.setValue('');
    });
    
    this.matriculaForm.get('datosPersonales.provincia')?.valueChanges.subscribe(prov => {
      this.distritosFiltrados = this.distritosPorProvincia[prov] || [];
      this.matriculaForm.get('datosPersonales.distrito')?.setValue('');
    });
    
    this.matriculaForm.get('datosComplementarios.sedeInstitucional')?.valueChanges.subscribe(sede => {
      if (sede && this.ubicacionesPorSede[sede]) {
        const ubicacion = this.ubicacionesPorSede[sede];
        this.matriculaForm.patchValue({
          datosPersonales: {
            departamento: ubicacion.departamento,
            provincia: ubicacion.provincia,
            distrito: ubicacion.distrito
          }
        });
      }
    });
    
    // Escuchar cambios en entorno de estudio (siempre activo)
    this.matriculaForm.get('datosComplementarios.entornoEstudio')?.valueChanges.subscribe(entorno => {
      this.actualizarTurnosPorEntorno(entorno);
      this.actualizarSedesPorEntorno(entorno);
    });
    
    // Escuchar cambios en carrera (solo si NO viene pre-seleccionada)
    if (!this.cursoPreSeleccionado) {
      this.matriculaForm.get('datosComplementarios.carreraVirtual')?.valueChanges.subscribe(carreraTitulo => {
        const cursoSeleccionado = this.cursosDisponibles.find(c => c.titulo === carreraTitulo);
        if (cursoSeleccionado) {
          this.actualizarPreciosPorCurso(cursoSeleccionado);
          this.matriculaForm.get('datosComplementarios.entornoEstudio')?.setValue(cursoSeleccionado.entorno, { emitEvent: true });
          this.matriculaForm.get('datosComplementarios.sedeInstitucional')?.setValue(cursoSeleccionado.sede);
        }
      });
    }
  }

  autocompletarDatosCurso(curso: Curso) {
    this.cursoPreSeleccionado = true;
    
    this.precioMatricula = curso.matricula.toFixed(2);
    this.precioMensualidad = curso.precio.toFixed(2);
    this.totalPagar = (curso.matricula + curso.precio).toFixed(2);
    
    this.matriculaForm.patchValue({
      datosComplementarios: {
        carreraVirtual: curso.titulo,
        entornoEstudio: curso.entorno,
        sedeInstitucional: curso.sede
      }
    });
    
    this.matriculaForm.get('datosComplementarios.carreraVirtual')?.disable();
    this.matriculaForm.get('datosComplementarios.entornoEstudio')?.disable();
    this.matriculaForm.get('datosComplementarios.sedeInstitucional')?.disable();
    
    this.actualizarTurnosPorEntorno(curso.entorno);
    this.actualizarSedesPorEntorno(curso.entorno);
  }

  actualizarTurnosPorEntorno(entorno: string) {
    if (entorno === 'Presencial') {
      this.turnosDisponibles = ['Mañana (8:00 AM - 1:00 PM)', 'Tarde (2:00 PM - 7:00 PM)'];
    } else if (entorno === 'Virtual') {
      this.turnosDisponibles = ['Virtual (6:00 PM - 10:00 PM)', 'Virtual (8:00 AM - 12:00 PM)'];
    } else {
      this.turnosDisponibles = ['Mañana', 'Tarde', 'Noche'];
    }
  }

  actualizarSedesPorEntorno(entorno: string) {
    if (entorno === 'Presencial') {
      this.sedesDisponibles = [...this.sedesPresenciales];
    } else if (entorno === 'Virtual') {
      this.sedesDisponibles = [...this.sedesVirtuales];
    } else {
      this.sedesDisponibles = [...this.sedesPresenciales, ...this.sedesVirtuales];
    }
    
    // Si la sede actual no está en las nuevas opciones, limpiar
    const sedeActual = this.matriculaForm.get('datosComplementarios.sedeInstitucional')?.value;
    if (!this.sedesDisponibles.includes(sedeActual)) {
      this.matriculaForm.get('datosComplementarios.sedeInstitucional')?.setValue('');
    }
  }

  actualizarPreciosPorCurso(curso: Curso) {
    this.precioMatricula = curso.matricula.toFixed(2);
    this.precioMensualidad = curso.precio.toFixed(2);
    this.totalPagar = (curso.matricula + curso.precio).toFixed(2);
  }

  onFotoSeleccionada(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => this.fotoSeleccionada = reader.result;
      reader.readAsDataURL(file);
    }
  }

  onFileSelected(event: any) {
    if (event.target.files[0]) this.nombreArchivoDni = event.target.files[0].name;
  }

  siguiente() {
    if (this.cursoPreSeleccionado) {
      this.matriculaForm.get('datosComplementarios.carreraVirtual')?.enable();
      this.matriculaForm.get('datosComplementarios.entornoEstudio')?.enable();
      this.matriculaForm.get('datosComplementarios.sedeInstitucional')?.enable();
    }
    
    let valido = false;
    if (this.pasoActual === 1) {
      valido = this.matriculaForm.get('datosPersonales')?.valid ?? false;
      const correosIguales = this.matriculaForm.get('datosPersonales')?.getError('correosNoCoinciden');
      if (correosIguales) {
        alert('Los correos electrónicos no coinciden.');
        return;
      }
    }
    else if (this.pasoActual === 2) valido = this.matriculaForm.get('datosComplementarios')?.valid ?? false;
    else if (this.pasoActual === 3) valido = this.matriculaForm.get('encuesta')?.valid ?? false;
    else if (this.pasoActual === 4) valido = this.matriculaForm.get('declaraciones')?.valid ?? false;
    
    if (this.cursoPreSeleccionado && this.pasoActual === 2) {
      this.matriculaForm.get('datosComplementarios.carreraVirtual')?.disable();
      this.matriculaForm.get('datosComplementarios.entornoEstudio')?.disable();
      this.matriculaForm.get('datosComplementarios.sedeInstitucional')?.disable();
    }
    
    if (valido && this.pasoActual < 5) {
      this.pasoActual++;
    } else if (!valido) {
      alert('Completa todos los campos obligatorios para continuar.');
    }
  }

  anterior() { 
    if (this.pasoActual > 1) this.pasoActual--; 
  }

  cancelar() {
    if (confirm('¿Estás seguro de que deseas salir? Se perderán todos los datos ingresados.')) {
      this.matriculaForm.reset();
      this.cursoService.limpiarCurso();
      this.router.navigate(['/']);
    }
  }

  seleccionarMetodoPago(metodo: string) {
    this.metodoPagoSeleccionado = metodo;
    this.matriculaForm.get('pago.metodoPago')?.setValue(metodo);
    this.mostrarPasarelaPago = true;
  }

  procesarPagoTarjeta() {
    if (!this.validarTarjeta()) {
      alert('Por favor, complete correctamente todos los datos de la tarjeta');
      return;
    }
    this.generarTicket();
  }

  procesarPagoTransferencia() {
    this.generarTicket();
  }

  validarTarjeta(): boolean {
    const numero = this.datosTarjeta.numero.replace(/\s/g, '');
    if (numero.length !== 16) {
      alert('El número de tarjeta debe tener 16 dígitos');
      return false;
    }
    if (!this.datosTarjeta.nombre || this.datosTarjeta.nombre.trim().length < 3) {
      alert('Ingrese el nombre completo del titular');
      return false;
    }
    if (!this.datosTarjeta.expiracion.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) {
      alert('Ingrese una fecha de expiración válida (MM/AA)');
      return false;
    }
    if (!this.datosTarjeta.cvv.match(/^\d{3,4}$/)) {
      alert('Ingrese un CVV válido (3 o 4 dígitos)');
      return false;
    }
    return true;
  }

  generarTicket() {
    const datosPersonales = this.matriculaForm.get('datosPersonales')?.value;
    const datosComplementarios = this.matriculaForm.get('datosComplementarios')?.value;
    
    this.ticketGenerado = {
      numeroTicket: 'TKT-' + Date.now(),
      fecha: new Date().toLocaleString(),
      estudiante: {
        nombres: datosPersonales.nombres,
        apellidos: `${datosPersonales.apellidoPaterno} ${datosPersonales.apellidoMaterno}`,
        tipoDocumento: datosPersonales.tipoDocumento,
        numeroDocumento: datosPersonales.numeroDocumento,
        correo: datosPersonales.correo,
        celular: datosPersonales.celular,
        direccion: datosPersonales.direccion,
        distrito: datosPersonales.distrito
      },
      matricula: {
        carrera: datosComplementarios.carreraVirtual,
        modalidad: datosComplementarios.entornoEstudio,
        sede: datosComplementarios.sedeInstitucional,
        turno: datosComplementarios.turnoDisponible,
        colegioProcedencia: datosComplementarios.nombreColegio,
        tipoColegio: datosComplementarios.tipoColegio,
        añoEgreso: datosComplementarios.añoEgreso
      },
      pago: {
        metodo: this.metodoPagoSeleccionado === 'tarjeta' ? 'Tarjeta de Crédito/Débito' : 'Transferencia Bancaria',
        montoMatricula: this.precioMatricula,
        montoMensualidad: this.precioMensualidad,
        total: this.totalPagar,
        fechaPago: new Date().toLocaleString()
      }
    };
    
    this.mostrarTicket = true;
    this.mostrarPasarelaPago = false;
  }

  cerrarTicket() {
    this.mostrarTicket = false;
    alert('¡Matrícula completada exitosamente! Revisa tu correo para más detalles.');
    this.matriculaForm.reset();
    this.cursoService.limpiarCurso();
    this.router.navigate(['/']);
  }

  formatearNumeroTarjeta(event: any) {
    let valor = event.target.value.replace(/\s/g, '');
    if (valor.length > 16) valor = valor.slice(0, 16);
    valor = valor.replace(/(\d{4})/g, '$1 ').trim();
    this.datosTarjeta.numero = valor;
  }

  formatearExpiracion(event: any) {
    let valor = event.target.value.replace(/\//g, '');
    if (valor.length > 4) valor = valor.slice(0, 4);
    if (valor.length >= 2) {
      valor = valor.slice(0, 2) + '/' + valor.slice(2);
    }
    this.datosTarjeta.expiracion = valor;
  }
}