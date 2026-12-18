import { Component } from '@angular/core';
import { TituloComponent } from '../shared/titulo/titulo.component'; // Ajuste o caminho se necessário
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [TituloComponent], // 👈 Necessário para usar <app-titulo> no HTML
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  titulo = 'Dashboard'; // Ou 'Dashboard'
  // Pega o 'v1' ou 'v2' do environment e transforma em maiúsculo ('V1' ou 'V2')
  versaoApi = environment.apiVersion.toUpperCase();
}
