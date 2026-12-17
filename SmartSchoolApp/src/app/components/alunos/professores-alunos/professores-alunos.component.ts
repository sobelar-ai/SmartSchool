import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Professor } from '../../../models/professor';
import { Disciplina } from '../../../models/disciplina';
import { Util } from '../../../util/util';

@Component({
  selector: 'app-professores-alunos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './professores-alunos.component.html',
  styleUrl: './professores-alunos.component.css'
})
export class ProfessoresAlunosComponent {

  @Input() public professores: Professor[] = [];
  @Output() closeModal = new EventEmitter<Professor>();

  disciplinaConcat(disciplinas?: Disciplina[]): string {
    if (!disciplinas || disciplinas.length === 0) {
      return '';
    }
    return Util.nomeConcat(disciplinas);
  }

  professorSelect(prof: Professor): void {
    this.closeModal.emit(prof);
  }

}
