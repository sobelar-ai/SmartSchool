import { Professor } from './professor';

export class Disciplina {
  id: number = 0;
  nome: string = '';
  cargaHoraria: number = 0;
  professorId: number = 0;
  professor?: Professor;
  cursoId: number = 1;
}
