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

  paginaAtual = signal<number>(1);
itensPorPagina = signal<number>(10);
totalPaginas = signal<number>(1);

filtroNome = signal<string>('');
filtroAtivo = signal<string>('');

carregarProfessores(): void {
  this.carregando.set(true);

  this.professorService.getAll(
    this.paginaAtual(),
    this.itensPorPagina(),
    this.filtroNome(),
    this.filtroAtivo()
  )
    .pipe(finalize(() => this.carregando.set(false)))
    .subscribe({
      next: (resposta) => {
        this.professores.set(resposta.result);
        if (resposta.pagination) {
          this.totalPaginas.set(resposta.pagination.totalPages);
        }
      },
      error: (erro) => {
        console.error(erro);
        this.toastr.error('Não foi possível carregar os professores.');
      }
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
  const select = event.target as HTMLSelectElement;
  this.itensPorPagina.set(Number(select.value));
  this.paginaAtual.set(1);
  this.carregarProfessores();
}


  disciplinaConcat(disciplinas?: Disciplina[]): string {
    if (!disciplinas || disciplinas.length === 0) {
      return '';
    }
    return Util.nomeConcat(disciplinas);
  }
}
