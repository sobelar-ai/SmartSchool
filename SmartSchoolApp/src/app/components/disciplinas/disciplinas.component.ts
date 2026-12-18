import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { TituloComponent } from '../shared/titulo/titulo.component';
import { DisciplinaService } from '../../services/disciplina.service';
import { ProfessorService } from '../../services/professor.service';
import { Disciplina } from '../../models/disciplina';
import { Professor } from '../../models/professor';

@Component({
  selector: 'app-disciplinas',
  standalone: true,
  imports: [TituloComponent, ReactiveFormsModule],
  templateUrl: './disciplinas.component.html',
  styleUrl: './disciplinas.component.css'
})
export class DisciplinasComponent implements OnInit {
  private fb = inject(FormBuilder);
  private disciplinaService = inject(DisciplinaService);
  private professorService = inject(ProfessorService);
  private toastr = inject(ToastrService);

  titulo = 'Disciplinas';
  disciplinas = signal<Disciplina[]>([]);
  professores = signal<Professor[]>([]);
  disciplinaSelecionada = signal<Disciplina | null>(null);
  carregando = signal<boolean>(false);
  disciplinaForm!: FormGroup;

  ngOnInit(): void {
    this.criarForm();
    this.carregarDisciplinas();
    this.carregarProfessores();
  }

  criarForm(): void {
    this.disciplinaForm = this.fb.group({
      id: [0],
      nome: ['', Validators.required],
      cargaHoraria: [60, [Validators.required, Validators.min(1)]],
      professorId: [0, [Validators.required, Validators.min(1)]],
      cursoId: [1]
    });
  }

  carregarDisciplinas(): void {
    this.carregando.set(true);
    this.disciplinaService.getAll()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (dados) => {
          this.disciplinas.set(dados);
          this.toastr.success('Disciplinas carregadas com sucesso!');
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Não foi possível carregar as disciplinas.');
        }
      });
  }

  carregarProfessores(): void {
    this.professorService.getAll().subscribe({
      next: (dados) => this.professores.set(dados.result),
      error: (erro) => console.error('Erro ao carregar professores:', erro)
    });
  }

  disciplinaSelect(disciplina: Disciplina): void {
    this.disciplinaSelecionada.set(disciplina);
    this.disciplinaForm.patchValue(disciplina);
  }

  disciplinaNova(): void {
    const nova = new Disciplina();
    nova.cargaHoraria = 60;
    this.disciplinaSelecionada.set(nova);
    this.disciplinaForm.reset(nova);
  }

  voltar(): void {
    this.disciplinaSelecionada.set(null);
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
      cursoId: Number(formValues.cursoId) || 1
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
          console.error(erro);
          this.toastr.error('Erro ao salvar disciplina.');
        }
      });
  } // <-- Faltava esta chave fechando o salvarDisciplina()

  deletarDisciplina(id: number): void {
    this.carregando.set(true);
    this.disciplinaService.delete(id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Disciplina excluída com sucesso!');
          this.carregarDisciplinas();
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao excluir disciplina.');
        }
      });
  }
}
