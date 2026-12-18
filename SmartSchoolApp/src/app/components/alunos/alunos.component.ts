import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';

import { TituloComponent } from '../shared/titulo/titulo.component';
import { AlunoService } from '../../services/aluno.service';
import { ProfessorService } from '../../services/professor.service';
import { Aluno } from '../../models/aluno';
import { Professor } from '../../models/professor';

@Component({
  selector: 'app-alunos',
  standalone: true,
  imports: [TituloComponent, ReactiveFormsModule, DatePipe],
  templateUrl: './alunos.component.html',
  styleUrl: './alunos.component.css'
})
export class AlunosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private alunoService = inject(AlunoService);
  private professorService = inject(ProfessorService);
  private toastr = inject(ToastrService);

  titulo = 'Alunos';
  alunos = signal<Aluno[]>([]);
  alunoSelecionado = signal<Aluno | null>(null);
  carregando = signal<boolean>(false);
  alunoForm!: FormGroup;

  // Signals de Paginação e Filtros
  paginaAtual = signal<number>(1);
  itensPorPagina = signal<number>(10);
  totalPaginas = signal<number>(1);

  filtroNome = signal<string>('');
  filtroMatricula = signal<number | null>(null);
  filtroAtivo = signal<string>('');

  // Signals para o Modal de Professores
  modalProfessoresAberto = signal<boolean>(false);
  professoresDoAluno = signal<Professor[]>([]);
  carregandoProfessores = signal<boolean>(false);

  ngOnInit(): void {
    this.criarForm();
    this.carregarAlunos();

    this.route.queryParams.subscribe(params => {
      const alunoId = Number(params['id']);
      if (alunoId) {
        this.alunoSelect(alunoId);
      }
    });
  }

  criarForm(): void {
    this.alunoForm = this.fb.group({
      id: [0],
      nome: ['', Validators.required],
      sobrenome: ['', Validators.required],
      telefone: ['', Validators.required],
      matricula: [''],
      dataNasc: ['', Validators.required],
      ativo: [true]
    });
  }

  carregarAlunos(): void {
    this.carregando.set(true);

    this.alunoService.getAll(
      this.paginaAtual(),
      this.itensPorPagina(),
      this.filtroNome(),
      this.filtroMatricula(),
      this.filtroAtivo()
    )
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (resposta) => {
          this.alunos.set(resposta.result);
          if (resposta.pagination) {
            this.totalPaginas.set(resposta.pagination.totalPages);
          }
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Não foi possível carregar os alunos.');
        }
      });
  }

  filtrar(): void {
    this.paginaAtual.set(1);
    this.carregarAlunos();
  }

  limparFiltros(): void {
    this.filtroNome.set('');
    this.filtroMatricula.set(null);
    this.filtroAtivo.set('');
    this.paginaAtual.set(1);
    this.carregarAlunos();
  }

  mudarPagina(novaPagina: number): void {
    if (novaPagina >= 1 && novaPagina <= this.totalPaginas()) {
      this.paginaAtual.set(novaPagina);
      this.carregarAlunos();
    }
  }

  alterarItensPorPagina(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.itensPorPagina.set(Number(select.value));
    this.paginaAtual.set(1);
    this.carregarAlunos();
  }

  professoresAluno(id: number): void {
    this.modalProfessoresAberto.set(true);
    this.carregandoProfessores.set(true);
    this.professoresDoAluno.set([]);

    this.professorService.getByAlunoId(id)
      .pipe(finalize(() => this.carregandoProfessores.set(false)))
      .subscribe({
        next: (professores) => {
          this.professoresDoAluno.set(professores);
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Não foi possível carregar os professores deste aluno.');
          this.fecharModalProfessores();
        }
      });
  }

  fecharModalProfessores(): void {
    this.modalProfessoresAberto.set(false);
  }

  alunoSelect(alunoOuId: Aluno | number): void {
    const id = typeof alunoOuId === 'number' ? alunoOuId : alunoOuId.id;
    this.carregando.set(true);

    this.alunoService.getById(id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (alunoReturn) => {
          this.alunoSelecionado.set(alunoReturn);

          const dataFormatada = alunoReturn.dataNasc
            ? new Date(alunoReturn.dataNasc).toISOString().split('T')[0]
            : '';

          this.alunoForm.patchValue({
            ...alunoReturn,
            dataNasc: dataFormatada
          });

          if (!alunoReturn.ativo) {
            this.alunoForm.disable();
          } else {
            this.alunoForm.enable();
          }
        },
        error: (error) => {
          this.toastr.error('Erro ao carregar aluno.');
          console.error('Erro detalhado da API:', error);
        }
      });
  }

  alunoNovo(): void {
    const novo: Aluno = { id: 0, nome: '', sobrenome: '', telefone: '', dataNasc: '', ativo: true };
    this.alunoSelecionado.set(novo);
    this.alunoForm.enable();
    this.alunoForm.reset(novo);
  }

  voltar(): void {
    this.alunoSelecionado.set(null);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: null },
      queryParamsHandling: 'merge'
    });
  }

  salvarAluno(): void {
    if (this.alunoForm.invalid) return;

    this.carregando.set(true);
    const formValues = this.alunoForm.value;

    const alunoParaEnviar = {
      id: Number(formValues.id),
      nome: formValues.nome,
      sobrenome: formValues.sobrenome,
      telefone: formValues.telefone,
      matricula: Number(formValues.matricula) || 0,
      dataNasc: formValues.dataNasc,
      ativo: formValues.ativo ?? true
    };

    const operacao = alunoParaEnviar.id === 0
      ? this.alunoService.post(alunoParaEnviar as Aluno)
      : this.alunoService.put(alunoParaEnviar as Aluno);

    operacao
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Aluno salvo com sucesso!');
          this.carregarAlunos();
          this.voltar();
        },
        error: (erro) => {
          console.error('Erro detalhado da API:', erro.error);
          this.toastr.error('Erro ao salvar aluno.');
        }
      });
  }

  trocarEstadoAluno(aluno: Aluno): void {
    const novoEstado = !aluno.ativo;
    this.carregando.set(true);

    this.alunoService.trocarEstado(aluno.id, novoEstado)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success(novoEstado ? 'Aluno ativado com sucesso!' : 'Aluno desativado com sucesso!');
          this.carregarAlunos();
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao alterar status do aluno.');
        }
      });
  }

  excluirAluno(aluno: Aluno): void {
    const confirmou = confirm(`Tem certeza que deseja excluir permanentemente o aluno ${aluno.nome} ${aluno.sobrenome}?`);
    if (!confirmou) return;

    this.carregando.set(true);

    this.alunoService.delete(aluno.id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Aluno excluído permanentemente!');
          if (this.alunoSelecionado()?.id === aluno.id) {
            this.voltar();
          }
          this.carregarAlunos();
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao excluir aluno. Verifique se há disciplinas vinculadas.');
        }
      });
  }
}
