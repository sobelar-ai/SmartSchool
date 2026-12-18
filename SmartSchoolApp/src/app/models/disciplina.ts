import { Professor } from './professor';
import { Aluno } from './aluno';

export interface Disciplina {
  id: number;
  nome: string;
  cargaHoraria?: number;
  prerequisitoId?: number | null;
  professorId: number;
  professor?: Professor;
  cursoId: number;
  ativo: boolean;
  alunos?: Aluno[];
}
