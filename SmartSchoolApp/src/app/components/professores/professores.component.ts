import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { TituloComponent } from '../shared/titulo/titulo.component';
import { ProfessorService } from '../../services/professor.service';
import { Professor } from '../../models/professor';

@Component({
  selector: 'app-professores',
  imports: [TituloComponent, ReactiveFormsModule],
  templateUrl: './professores.component.html',
  styleUrl: './professores.component.css'
})
export class ProfessoresComponent implements OnInit {
  private fb = inject(FormBuilder);
  private professorService = inject(ProfessorService);
  private toastr = inject(ToastrService);

  titulo = 'Professores';
  professores = signal<Professor[]>([]);
  professorSelecionado = signal<Professor | null>(null);
  carregando = signal<boolean>(false);
  professorForm!: FormGroup;

  ngOnInit(): void {
    this.criarForm();
    this.carregarProfessores();
  }

  criarForm(): void {
    this.professorForm = this.fb.group({
      id:[0],
      registro:[0],
      nome: ['', Validators.required],
      sobrenome: ['', Validators.required],
      telefone: [''],
      ativo: [true]
    });
  }

  carregarProfessores(): void {
    this.carregando.set(true);

    this.professorService.getAll()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (dados) => this.professores.set(dados),
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Não foi possível carregar os professores.');
        }
      });
  }

  professorSelect(professor: Professor): void {
    this.professorSelecionado.set(professor);
    this.professorForm.patchValue(professor);
  }

  professorNovo(): void {
    const novo: Professor = { id: 0, registro: 0, nome: '', sobrenome: '', telefone: '', ativo: true };
    this.professorSelecionado.set(novo);
    this.professorForm.reset(novo);
  }

  voltar(): void {
    this.professorSelecionado.set(null);
  }

  salvarProfessor(): void {
    if (this.professorForm.invalid) return;

    this.carregando.set(true);
    const formValues = this.professorForm.value;

    const professorParaEnviar = {
      id: Number(formValues.id),
      registro: Number(formValues.registro) || 0,
      nome: formValues.nome,
      sobrenome: formValues.sobrenome,
      telefone: formValues.telefone,
      ativo: formValues.ativo ?? true
    };

    const operacao = professorParaEnviar.id === 0
      ? this.professorService.post(professorParaEnviar as Professor)
      : this.professorService.put(professorParaEnviar as Professor);

    operacao
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Professor salvo com sucesso!');
          this.carregarProfessores();
          this.voltar();
        },
        error: (erro) => {
          console.error('Erro detalhado da API:', erro.error);
          this.toastr.error('Erro ao salvar professor.');
        }
      });
  }

  deletarProfessor(id: number): void {
    this.carregando.set(true);

    this.professorService.delete(id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Professor excluído!');
          this.carregarProfessores();
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao excluir professor.');
        }
      });
  }
}
