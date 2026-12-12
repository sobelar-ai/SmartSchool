import { Component } from '@angular/core';
import { TituloComponent } from '../shared/titulo/titulo.component'; // Ajuste o caminho se necessário

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [TituloComponent], // 👈 Necessário para usar <app-titulo> no HTML
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  titulo = 'Dashboard'; // Ou 'Dashboard'
}
