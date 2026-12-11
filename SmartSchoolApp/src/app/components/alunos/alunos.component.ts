import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { TituloComponent } from '../shared/titulo/titulo.component';
import { AlunoService } from '../../services/aluno.service';
import { Aluno } from '../../models/aluno';

@Component({
  selector: 'app-alunos',
  imports: [TituloComponent, ReactiveFormsModule, DatePipe],
  templateUrl: './alunos.component.html',
  styleUrl: './alunos.component.css'
})
export class AlunosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private alunoService = inject(AlunoService);
  private toastr = inject(ToastrService);

  titulo = 'Alunos';
  alunos = signal<Aluno[]>([]);
  alunoSelecionado = signal<Aluno | null>(null);
  carregando = signal<boolean>(false);
  alunoForm!: FormGroup;

  ngOnInit(): void {
    this.criarForm();
    this.carregarAlunos();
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

    this.alunoService.getAll()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (dados) => this.alunos.set(dados),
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
