import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';

import { TituloComponent } from '../shared/titulo/titulo.component';
import { DisciplinaService } from '../../services/disciplina.service';
import { ProfessorService } from '../../services/professor.service';
import { AlunoService } from '../../services/aluno.service';
import { CursoService } from '../../services/curso.service';
import { Disciplina } from '../../models/disciplina';
import { Professor } from '../../models/professor';
import { Aluno } from '../../models/aluno';
import { Curso } from '../../models/curso';

@Component({
  selector: 'app-disciplinas',
  standalone: true,
  imports: [TituloComponent, ReactiveFormsModule],
  templateUrl: './disciplinas.component.html',
  styleUrl: './disciplinas.component.css'
})
export class DisciplinasComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private disciplinaService = inject(DisciplinaService);
  private professorService = inject(ProfessorService);
  private alunoService = inject(AlunoService);
  private cursoService = inject(CursoService);
  private toastr = inject(ToastrService);

  titulo = 'Disciplinas';
  disciplinas = signal<Disciplina[]>([]);
  professores = signal<Professor[]>([]);
  cursos = signal<Curso[]>([]);
  disciplinaSelecionada = signal<Disciplina | null>(null);
  carregando = signal<boolean>(false);
  disciplinaForm!: FormGroup;

  // Paginação e Filtros
  paginaAtual = signal<number>(1);
  itensPorPagina = signal<number>(10);
  totalPaginas = signal<number>(1);

  filtroNome = signal<string>('');
  filtroAtivo = signal<string>('');

  // Signals para o Modal de Alunos Matriculados
  modalAlunosAberto = signal<boolean>(false);
  alunosDaDisciplina = signal<Aluno[]>([]);
  carregandoAlunos = signal<boolean>(false);
  disciplinaModalAtual = signal<Disciplina | null>(null);

  // Signals para Matrícula / Remoção no Modal
  todosAlunos = signal<Aluno[]>([]);
  alunoParaMatricularId = signal<number | null>(null);
  processandoMatricula = signal<boolean>(false);

  alunosDisponiveis = computed(() => {
    const matriculadosIds = this.alunosDaDisciplina().map(a => a.id);
    return this.todosAlunos().filter(a => a.ativo && !matriculadosIds.includes(a.id));
  });

  ngOnInit(): void {
    this.criarForm();
    this.carregarDisciplinas();
    this.carregarProfessores();
    this.carregarCursos();

    this.route.queryParams.subscribe(params => {
      const disciplinaId = Number(params['id']);
      if (disciplinaId) {
        this.disciplinaSelect(disciplinaId);
      }
    });
  }

  criarForm(): void {
    this.disciplinaForm = this.fb.group({
      id: [0],
      nome: ['', Validators.required],
      cargaHoraria: [60, [Validators.required, Validators.min(0)]],
      professorId: [null, Validators.required],
      cursoId: [null, Validators.required],
      ativo: [true]
    });
  }

  carregarDisciplinas(): void {
    this.carregando.set(true);

    this.disciplinaService.getAll(
      this.paginaAtual(),
      this.itensPorPagina(),
      this.filtroNome(),
      this.filtroAtivo()
    )
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (resposta) => {
          this.disciplinas.set(resposta.result);
          if (resposta.pagination) {
            this.totalPaginas.set(resposta.pagination.totalPages);
          }
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Não foi possível carregar as disciplinas.');
        }
      });
  }

  carregarProfessores(): void {
    this.professorService.getAll().subscribe({
      next: (resposta: any) => {
        const lista = Array.isArray(resposta) ? resposta : (resposta.result || []);
        this.professores.set(lista);
      },
      error: (erro) => console.error('Erro ao carregar professores:', erro)
    });
  }

  carregarCursos(): void {
    this.cursoService.getAll().subscribe({
      next: (cursos) => this.cursos.set(cursos),
      error: (erro) => console.error('Erro ao carregar cursos:', erro)
    });
  }

  filtrar(): void {
    this.paginaAtual.set(1);
    this.carregarDisciplinas();
  }

  limparFiltros(): void {
    this.filtroNome.set('');
    this.filtroAtivo.set('');
    this.paginaAtual.set(1);
    this.carregarDisciplinas();
  }

  mudarPagina(novaPagina: number): void {
    if (novaPagina >= 1 && novaPagina <= this.totalPaginas()) {
      this.paginaAtual.set(novaPagina);
      this.carregarDisciplinas();
    }
  }

  alterarItensPorPagina(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.itensPorPagina.set(Number(select.value));
    this.paginaAtual.set(1);
    this.carregarDisciplinas();
  }

  alunosDisciplina(disciplina: Disciplina): void {
    this.disciplinaModalAtual.set(disciplina);
    this.modalAlunosAberto.set(true);
    this.alunosDaDisciplina.set([]);
    this.alunoParaMatricularId.set(null);

    this.carregarAlunosMatriculados(disciplina.id);

    if (this.todosAlunos().length === 0) {
      this.alunoService.getAll(1, 50, '', null, 'true').subscribe({
        next: (resp) => this.todosAlunos.set(resp.result),
        error: (err) => console.error('Erro ao carregar lista de alunos:', err)
      });
    }
  }

  carregarAlunosMatriculados(disciplinaId: number): void {
    this.carregandoAlunos.set(true);

    this.alunoService.getByDisciplinaId(disciplinaId)
      .pipe(finalize(() => this.carregandoAlunos.set(false)))
      .subscribe({
        next: (alunos) => this.alunosDaDisciplina.set(alunos),
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Não foi possível carregar os alunos desta disciplina.');
          this.fecharModalAlunos();
        }
      });
  }

  matricularAluno(): void {
    const disc = this.disciplinaModalAtual();
    const alunoId = this.alunoParaMatricularId();
    if (!disc || !alunoId) return;

    this.processandoMatricula.set(true);

    this.disciplinaService.matricularAluno(disc.id, alunoId)
      .pipe(finalize(() => this.processandoMatricula.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Aluno matriculado com sucesso!');
          this.alunoParaMatricularId.set(null);
          this.carregarAlunosMatriculados(disc.id);
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error(erro.error || 'Erro ao matricular aluno.');
        }
      });
  }

  desmatricularAluno(aluno: Aluno): void {
    const disc = this.disciplinaModalAtual();
    if (!disc) return;

    const confirmou = confirm(`Deseja remover ${aluno.nome} ${aluno.sobrenome} da disciplina ${disc.nome}?`);
    if (!confirmou) return;

    this.processandoMatricula.set(true);

    this.disciplinaService.desmatricularAluno(disc.id, aluno.id)
      .pipe(finalize(() => this.processandoMatricula.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Aluno removido da disciplina!');
          this.carregarAlunosMatriculados(disc.id);
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao remover aluno da disciplina.');
        }
      });
  }

  fecharModalAlunos(): void {
    this.modalAlunosAberto.set(false);
    this.disciplinaModalAtual.set(null);
    this.alunoParaMatricularId.set(null);
  }

  irParaAluno(alunoId: number): void {
    this.fecharModalAlunos();
    this.router.navigate(['/alunos'], { queryParams: { id: alunoId } });
  }

  disciplinaSelect(discOuId: Disciplina | number): void {
    const id = typeof discOuId === 'number' ? discOuId : discOuId.id;
    this.carregando.set(true);

    this.disciplinaService.getById(id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (discReturn) => {
          this.disciplinaSelecionada.set(discReturn);
          this.disciplinaForm.patchValue(discReturn);

          if (!discReturn.ativo) {
            this.disciplinaForm.disable();
          } else {
            this.disciplinaForm.enable();
          }
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao carregar disciplina.');
        }
      });
  }

  disciplinaNovo(): void {
    const nova: Disciplina = {
      id: 0,
      nome: '',
      cargaHoraria: 60,
      professorId: 0,
      cursoId: 0,
      ativo: true
    };
    this.disciplinaSelecionada.set(nova);
    this.disciplinaForm.enable();
    this.disciplinaForm.reset({
      id: 0,
      nome: '',
      cargaHoraria: 60,
      professorId: null,
      cursoId: this.cursos().length > 0 ? this.cursos()[0].id : null,
      ativo: true
    });
  }

  voltar(): void {
    this.disciplinaSelecionada.set(null);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: null },
      queryParamsHandling: 'merge'
    });
  }

  salvarDisciplina(): void {
    if (this.disciplinaForm.invalid) return;

    this.carregando.set(true);
    const formValues = this.disciplinaForm.value;

    const disciplinaParaEnviar: Disciplina = {
      id: Number(formValues.id),
      nome: formValues.nome,
      cargaHoraria: Number(formValues.cargaHoraria),
      professorId: Number(formValues.professorId),
      cursoId: Number(formValues.cursoId),
      ativo: formValues.ativo ?? true
    };

    const operacao = disciplinaParaEnviar.id === 0
      ? this.disciplinaService.post(disciplinaParaEnviar)
      : this.disciplinaService.put(disciplinaParaEnviar);

    operacao
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Disciplina salva com sucesso!');
          this.carregarDisciplinas();
          this.voltar();
        },
        error: (erro) => {
          console.error('Erro detalhado da API:', erro.error);
          this.toastr.error('Erro ao salvar disciplina.');
        }
      });
  }

  trocarEstadoDisciplina(disciplina: Disciplina): void {
    const novoEstado = !disciplina.ativo;
    this.carregando.set(true);

    this.disciplinaService.trocarEstado(disciplina.id, novoEstado)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success(novoEstado ? 'Disciplina ativada com sucesso!' : 'Disciplina desativada com sucesso!');
          this.carregarDisciplinas();
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao alterar status da disciplina.');
        }
      });
  }

  excluirDisciplina(disciplina: Disciplina): void {
    const confirmou = confirm(`Tem certeza que deseja excluir permanentemente a disciplina ${disciplina.nome}?`);
    if (!confirmou) return;

    this.carregando.set(true);

    this.disciplinaService.delete(disciplina.id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Disciplina excluída permanentemente!');
          if (this.disciplinaSelecionada()?.id === disciplina.id) {
            this.voltar();
          }
          this.carregarDisciplinas();
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao excluir disciplina. Verifique se há alunos matriculados.');
        }
      });
  }
}
