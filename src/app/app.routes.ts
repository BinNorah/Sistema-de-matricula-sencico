import { Routes } from '@angular/router';
import { InicioComponent } from './inicio/inicio.component';
import { MatriculaComponent } from './matricula/matricula.component';

export const routes: Routes = [
  // Ruta por defecto (cuando entras a localhost:4200)
  { path: '', component: InicioComponent },
  
  // Ruta del formulario (cuando entras a localhost:4200/matricula)
  { path: 'matricula', component: MatriculaComponent },
  
  // Si el usuario escribe una ruta que no existe, lo regresamos al inicio
  { path: '**', redirectTo: '' }
];