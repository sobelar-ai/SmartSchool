import { Component } from '@angular/core';
import { TituloComponent } from '../shared/titulo/titulo.component';

@Component({
  imports: [TituloComponent],
  selector: 'app-perfil',
  styleUrl: './perfil.component.css',
  templateUrl: './perfil.component.html',
})
export class PerfilComponent {
  titulo = 'Perfil';
}
