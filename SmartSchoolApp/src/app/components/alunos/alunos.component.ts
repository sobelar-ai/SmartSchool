import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { TituloComponent } from '../shared/titulo/titulo.component';
import { AlunoService } from '../../services/aluno.service';
import { ProfessorService } from '../../services/professor.service'; // 👈 Novo import
import { Aluno } from '../../models/aluno';
import { Professor } from '../../models/professor'; // 👈 Novo import

@Component({
  selector: 'app-alunos',
  imports: [TituloComponent, ReactiveFormsModule, DatePipe],
  templateUrl: './alunos.component.html',
  styleUrl: './alunos.component.css'
})
export class AlunosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private alunoService = inject(AlunoService);
  private professorService = inject(ProfessorService); // 👈 Injeção do ProfessorService
  private toastr = inject(ToastrService);

  titulo = 'Alunos';
  alunos = signal<Aluno[]>([]);
  alunoSelecionado = signal<Aluno | null>(null);
  carregando = signal<boolean>(false);
  alunoForm!: FormGroup;

  // 👇 Signals para o Modal de Professores
  modalProfessoresAberto = signal<boolean>(false);
  professoresDoAluno = signal<Professor[]>([]);
  carregandoProfessores = signal<boolean>(false);

  ngOnInit(): void {
    this.criarForm();
    this.carregarAlunos();
  }

  // 👇 Método atualizado para buscar professores e abrir o modal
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

  // ... (mantenha todos os seus outros métodos criarForm, carregarAlunos, alunoSelect, alunoNovo, voltar, salvarAluno e deletarAluno intactos aqui embaixo)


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

  this.alunoService.getAll()
    .pipe(finalize(() => this.carregando.set(false)))
    .subscribe({
      next: (dados) => {
        this.alunos.set(dados);
        this.toastr.success('Alunos foram carregados com Sucesso!');
      },
      error: (erro) => {
        console.error(erro);
        this.toastr.error('Não foi possível carregar os alunos.');
      }
    });
}

  alunoSelect(aluno: Aluno): void {
    this.alunoSelecionado.set(aluno);
    const dataFormatada = aluno.dataNasc
      ? new Date(aluno.dataNasc).toISOString().split('T')[0]
      : '';

    this.alunoForm.patchValue({
      ...aluno,
      dataNasc: dataFormatada
    });
  }

  alunoNovo(): void {
    const novo: Aluno = { id: 0, nome: '', sobrenome: '', telefone: '', dataNasc: '', ativo: true };
    this.alunoSelecionado.set(novo);
    this.alunoForm.reset(novo);
  }

  voltar(): void {
    this.alunoSelecionado.set(null);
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

  deletarAluno(id: number): void {
    this.carregando.set(true);

    this.alunoService.delete(id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Aluno excluído!');
          this.carregarAlunos();
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao excluir aluno.');
        }
      });
  }
}
