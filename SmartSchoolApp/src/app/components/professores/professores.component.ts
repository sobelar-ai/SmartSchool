import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router'; // 1. Importe o RouterLink
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';

import { Professor } from '../../models/professor';
import { Disciplina } from '../../models/disciplina';
import { ProfessorService } from '../../services/professor.service';
import { TituloComponent } from '../shared/titulo/titulo.component';
import { Util } from '../../util/util';

@Component({
  selector: 'app-professores',
  standalone: true,
  imports: [TituloComponent, RouterLink], // 2. Adicione RouterLink aqui
  templateUrl: './professores.component.html',
  styleUrl: './professores.component.css'
})
export class ProfessoresComponent implements OnInit {
  private professorService = inject(ProfessorService);
  private toastr = inject(ToastrService);

  titulo = 'Professores';
  professores = signal<Professor[]>([]);
  carregando = signal<boolean>(false);

  ngOnInit(): void {
    this.carregarProfessores();
  }

  carregarProfessores(): void {
    this.carregando.set(true);

    this.professorService.getAll()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (dados: any) => {
          this.professores.set(dados.result ?? dados);
          this.toastr.success('Professores foram carregados com sucesso!');
        },
        error: (error: any) => {
          this.toastr.error('Professores não carregados!');
          console.error(error);
        }
      });
  }

  disciplinaConcat(disciplinas?: Disciplina[]): string {
    if (!disciplinas || disciplinas.length === 0) {
      return '';
    }
    return Util.nomeConcat(disciplinas);
  }
}
