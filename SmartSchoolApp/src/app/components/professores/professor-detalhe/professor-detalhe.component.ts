import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';

import { Professor } from '../../../models/professor';
import { ProfessorService } from '../../../services/professor.service';
import { TituloComponent } from '../../shared/titulo/titulo.component';

@Component({
  selector: 'app-professor-detalhe',
  standalone: true,
  imports: [TituloComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './professor-detalhe.component.html',
  styleUrl: './professor-detalhe.component.css'
})
export class ProfessorDetalheComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private professorService = inject(ProfessorService);
  private toastr = inject(ToastrService);

  professor = signal<Professor | null>(null);
  carregando = signal<boolean>(false);
  professorForm!: FormGroup;

  ngOnInit(): void {
    this.criarForm();
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id && id > 0) {
      this.carregarProfessor(id);
    } else {
      this.professor.set({ id: 0, registro: 0, nome: '', sobrenome: '', telefone: '' } as Professor);
    }
  }

  criarForm(): void {
    this.professorForm = this.fb.group({
      id: [0],
      registro: [0],
      nome: ['', Validators.required],
      sobrenome: ['', Validators.required],
      telefone: ['']
    });
  }

  carregarProfessor(id: number): void {
    this.carregando.set(true);
    this.professorService.getById(id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (prof) => {
          this.professor.set(prof);
          this.professorForm.patchValue(prof);
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Não foi possível carregar os dados do professor.');
          this.router.navigate(['/professores']);
        }
      });
  }
    alunosDisciplina(disciplinaId: number): void {
    console.log('Disciplina selecionada:', disciplinaId);
    // Aqui abriremos o modal de alunos desta disciplina
  }


  salvarProfessor(): void {
    if (this.professorForm.invalid) return;

    this.carregando.set(true);
    const profParaEnviar = {
      ...this.professor(),
      ...this.professorForm.value,
      id: Number(this.professorForm.value.id) || 0,
      registro: Number(this.professorForm.value.registro) || 0
    };

    const operacao = profParaEnviar.id === 0
      ? this.professorService.post(profParaEnviar as Professor)
      : this.professorService.put(profParaEnviar as Professor);

    operacao
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.toastr.success(profParaEnviar.id === 0 ? 'Professor cadastrado com sucesso!' : 'Professor atualizado com sucesso!');
          this.router.navigate(['/professores']);
        },
        error: (erro) => {
          console.error(erro);
          this.toastr.error('Erro ao salvar dados do professor.');
        }
      });
  }
}
