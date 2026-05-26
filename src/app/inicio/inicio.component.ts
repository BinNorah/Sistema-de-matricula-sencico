import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CursoService, Curso } from '../services/curso.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css'
})
export class InicioComponent {
  private router = inject(Router);
  private cursoService = inject(CursoService);
  
  listaCursos: Curso[] = [];

  constructor() {
    this.listaCursos = this.cursoService.getCursos();
  }

  scrollACursos() {
    document.getElementById('seccion-cursos')?.scrollIntoView({ behavior: 'smooth' });
  }

  seleccionarCursoYMatricular(cursoElegido: Curso) {
    this.cursoService.setCurso(cursoElegido);
    this.router.navigate(['/matricula']);
  }
}