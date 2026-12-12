import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Professor } from '../../models/professor';
import { ProfessorService } from '../../services/professor.service';
import { TituloComponent } from '../shared/titulo/titulo.component';

@Component({
  selector: 'app-professores',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TituloComponent],
  templateUrl: './professores.component.html',
  styleUrl: './professores.component.css'
})
export class ProfessoresComponent implements OnInit {
  private fb = inject(FormBuilder);
  private professorService = inject(ProfessorService);

  public titulo = 'Professores';
  
  // Signals usados no seu HTML
  public professores = signal<Professor[]>([]);
  public professorSelecionado = signal<Professor | null>(null);
  public carregando = signal<boolean>(false);

  public professorForm!: FormGroup;
  public modo = 'post';

  ngOnInit(): void {
    this.criarForm();
    this.carregarProfessores();
  }

  criarForm(): void {
    this.professorForm = this.fb.group({
      id:[0],
      registro: [0],
      nome: ['', Validators.required],
      sobrenome: ['', Validators.required],
      telefone: ['']
    });
  }

  carregarProfessores(): void {
    this.carregando.set(true);
    this.professorService.getAll().subscribe({
      next: (lista: Professor[]) => {
        this.professores.set(lista);
        this.carregando.set(false);
      },
      error: (erro: any) => {
        console.error('Erro ao carregar professores:', erro);
        this.carregando.set(false);
      }
    });
  }

  salvarProfessor(): void {
    if (this.professorForm.invalid) return;

    this.carregando.set(true);
    const professor: Professor = this.professorForm.value;

    if (this.modo === 'post') {
      this.professorService.post(professor).subscribe({
        next: () => {
          this.carregarProfessores();
          this.voltar();
        },
        error: (erro: any) => {
          console.error('Erro ao cadastrar professor:', erro);
          this.carregando.set(false);
        }
      });
    } else {
      this.professorService.put(professor).subscribe({
        next: () => {
          this.carregarProfessores();
          this.voltar();
        },
        error: (erro: any) => {
          console.error('Erro ao atualizar professor:', erro);
          this.carregando.set(false);
        }
      });
    }
  }

  professorSelect(professor: Professor): void {
    this.modo = 'put';
    this.professorSelecionado.set(professor);
    this.professorForm.patchValue(professor);
  }

  professorNovo(): void {
    this.modo = 'post';
    // Define id: 0 para ativar a condição @if (professor.id === 0) no seu HTML
    const novoProf = { id: 0, registro: 0, nome: '', sobrenome: '', telefone: '' } as Professor;
    this.professorSelecionado.set(novoProf);
    this.professorForm.reset(novoProf);
  }

  deletarProfessor(id: number): void {
    this.carregando.set(true);
    this.professorService.delete(id).subscribe({
      next: () => {
        this.carregarProfessores();
      },
      error: (erro: any) => {
        console.error('Erro ao excluir professor:', erro);
        this.carregando.set(false);
      }
    });
  }

  voltar(): void {
    this.professorSelecionado.set(null);
  }
}
