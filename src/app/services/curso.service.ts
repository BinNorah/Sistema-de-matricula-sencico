import { Injectable } from '@angular/core';

export interface Curso {
  categoria: string;
  vacantes: number;
  titulo: string;
  descripcion: string;
  duracion: string;
  horario: string;
  inicioFin: string;
  horasCurso: string;
  docente: string;
  entorno: string;
  sede: string;
  aula: string;
  cursosLlevar: string[];
  matricula: number;
  precio: number;
}

@Injectable({
  providedIn: 'root'
})
export class CursoService {
  private cursoSeleccionado: Curso | null = null;
  
  sedesDisponibles: string[] = ['Sede Lima Centro', 'Sede Callao', 'Sede Norte', 'Sede Sur'];
  turnosDisponibles: { [key: string]: string[] } = {
    'Presencial': ['Mañana (8:00 AM - 1:00 PM)', 'Tarde (2:00 PM - 7:00 PM)'],
    'Virtual': ['Virtual (6:00 PM - 10:00 PM)', 'Virtual (8:00 AM - 12:00 PM)']
  };
  
  listaCursos: Curso[] = [
    {
      categoria: 'Construcción',
      vacantes: 25,
      titulo: 'Técnico en Construcción Civil',
      descripcion: 'Forma profesionales técnicos capacitados en obras civiles y gestión de proyectos de construcción.',
      duracion: '3 años',
      horario: 'Lunes a Viernes, 8:00 AM - 1:00 PM',
      inicioFin: '15 Ago 2026 - 20 Dic 2026',
      horasCurso: '120 horas académicas',
      docente: 'Ing. Roberto Sánchez',
      entorno: 'Presencial',
      sede: 'Sede Lima Centro',
      aula: 'Pabellón B - Aula 204',
      cursosLlevar: ['Topografía Básica', 'Lectura de Planos', 'Seguridad en Obra'],
      matricula: 200,
      precio: 350
    },
    {
      categoria: 'Tecnología',
      vacantes: 30,
      titulo: 'Desarrollo de Software',
      descripcion: 'Aprende programación moderna, desarrollo web y aplicaciones móviles con tecnologías actuales.',
      duracion: '2.5 años',
      horario: 'Lunes, Miércoles y Viernes, 6:00 PM - 10:00 PM',
      inicioFin: '20 Ago 2026 - 15 Dic 2026',
      horasCurso: '150 horas académicas',
      docente: 'Ing. Carlos Mendoza',
      entorno: 'Virtual',
      sede: 'Plataforma Online',
      aula: 'Sala Meet 1',
      cursosLlevar: ['Lógica de Programación', 'Diseño Web (HTML/CSS)', 'Base de Datos'],
      matricula: 200,
      precio: 400
    },
    {
      categoria: 'Administración',
      vacantes: 20,
      titulo: 'Administración de Empresas',
      descripcion: 'Desarrolla habilidades gerenciales y de liderazgo para gestionar organizaciones exitosas.',
      duracion: '3 años',
      horario: 'Martes y Jueves, 8:00 AM - 1:00 PM',
      inicioFin: '17 Ago 2026 - 18 Dic 2026',
      horasCurso: '110 horas académicas',
      docente: 'Lic. María Fernanda Ríos',
      entorno: 'Presencial',
      sede: 'Sede Callao',
      aula: 'Pabellón A - Aula 102',
      cursosLlevar: ['Administración General', 'Contabilidad Básica', 'Marketing'],
      matricula: 150,
      precio: 320
    },
    {
      categoria: 'Diseño',
      vacantes: 18,
      titulo: 'Diseño Gráfico Digital',
      descripcion: 'Domina las herramientas profesionales de diseño y creatividad visual para medios digitales.',
      duracion: '2 años',
      horario: 'Sábados y Domingos, 9:00 AM - 2:00 PM',
      inicioFin: '22 Ago 2026 - 20 Dic 2026',
      horasCurso: '100 horas académicas',
      docente: 'Lic. Andrés Luján',
      entorno: 'Virtual',
      sede: 'Plataforma Online',
      aula: 'Sala Zoom 3',
      cursosLlevar: ['Ilustración Digital', 'Retoque Fotográfico', 'Branding'],
      matricula: 180,
      precio: 360
    },
    {
      categoria: 'Salud',
      vacantes: 15,
      titulo: 'Enfermería Técnica',
      descripcion: 'Formación integral en cuidados de salud y atención al paciente en diversos contextos.',
      duracion: '3 años',
      horario: 'Lunes a Viernes, 2:00 PM - 7:00 PM',
      inicioFin: '15 Ago 2026 - 20 Dic 2026',
      horasCurso: '180 horas académicas',
      docente: 'Dra. Elena Villalobos',
      entorno: 'Presencial',
      sede: 'Sede Lima Centro',
      aula: 'Laboratorio de Salud 1',
      cursosLlevar: ['Anatomía Humana', 'Primeros Auxilios', 'Asistencia al Paciente'],
      matricula: 250,
      precio: 380
    },
    {
      categoria: 'Mecánica',
      vacantes: 20,
      titulo: 'Mecatrónica Automotriz',
      descripcion: 'Aprende a diagnosticar, reparar y mantener sistemas automotrices modernos y electrónicos.',
      duracion: '3 años',
      horario: 'Lunes, Miércoles y Viernes, 8:00 AM - 1:00 PM',
      inicioFin: '17 Ago 2026 - 18 Dic 2026',
      horasCurso: '160 horas académicas',
      docente: 'Ing. Martín Cáceres',
      entorno: 'Presencial',
      sede: 'Sede Callao',
      aula: 'Taller de Mecánica A',
      cursosLlevar: ['Electricidad Automotriz', 'Motores de Combustión', 'Inyección Electrónica'],
      matricula: 220,
      precio: 390
    }
  ];

  getCursos(): Curso[] {
    return this.listaCursos;
  }

  setCurso(curso: Curso): void {
    this.cursoSeleccionado = curso;
  }

  getCurso(): Curso | null {
    return this.cursoSeleccionado;
  }

  limpiarCurso(): void {
    this.cursoSeleccionado = null;
  }

  getSedes(): string[] {
    return this.sedesDisponibles;
  }

  getTurnosPorEntorno(entorno: string): string[] {
    return this.turnosDisponibles[entorno] || ['Mañana', 'Tarde', 'Noche'];
  }
}