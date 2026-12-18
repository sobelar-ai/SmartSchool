import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';

import { Professor } from '../../models/professor';
import { Disciplina } from '../../models/disciplina';
import { ProfessorService } from '../../services/professor.service';
import { TituloComponent } from '../shared/titulo/titulo.component';

@Component({
  selector: 'app-professores',
  standalone: true,
  imports: [TituloComponent, RouterLink],
  templateUrl: './professores.component.html',
  styleUrl: './professores.component.css'
})
export class ProfessoresComponent implements OnInit {
  private professorService = inject(ProfessorService);
  private toastr = inject(ToastrService);

  titulo = 'Professores';
  professores = signal<Professor[]>([]);
  carregando = signal<boolean>(false);

  paginaAtual = signal<number>(1);
  itensPorPagina = signal<number>(10);
  totalPaginas = signal<number>(1);

  filtroNome = signal<string>('');
  filtroAtivo = signal<string>('');

  ngOnInit(): void {
    this.carregarProfessores();
  }

  carregarProfessores(): void {
    this.carregando.set(true);

    this.professorService
      .getAll(
        this.paginaAtual(),
        this.itensPorPagina(),
        this.filtroNome(),
        this.filtroAtivo()
      )
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
                next: (response: any) => {
          const lista = Array.isArray(response)
            ? response
            : (response?.result ?? response?.items ?? response?.data ?? response?.body ?? []);

          this.professores.set(lista);

          if (response?.pagination) {
            this.totalPaginas.set(response.pagination.totalPages || 1);
          } else if (response?.totalPages) {
            this.totalPaginas.set(response.totalPages || 1);
          } else if (response?.headers?.get('Pagination')) {
            const paginacao = JSON.parse(response.headers.get('Pagination'));
            this.totalPaginas.set(paginacao.totalPages || 1);
          }
        },

      });
  }

  filtrar(): void {
    this.paginaAtual.set(1);
    this.carregarProfessores();
  }

  limparFiltros(): void {
    this.filtroNome.set('');
    this.filtroAtivo.set('');
    this.paginaAtual.set(1);
    this.carregarProfessores();
  }

  mudarPagina(novaPagina: number): void {
    if (novaPagina >= 1 && novaPagina <= this.totalPaginas()) {
      this.paginaAtual.set(novaPagina);
      this.carregarProfessores();
    }
  }

  alterarItensPorPagina(event: Event): void {
    const valor = Number((event.target as HTMLSelectElement).value);
    this.itensPorPagina.set(valor);
    this.paginaAtual.set(1);
    this.carregarProfessores();
  }

  disciplinaConcat(disciplinas?: Disciplina[]): string {
    if (!disciplinas || disciplinas.length === 0) return '';
    return disciplinas.map(d => d.nome).join(', ');
  }
}
