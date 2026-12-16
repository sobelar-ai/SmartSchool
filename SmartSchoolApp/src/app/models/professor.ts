import { Disciplina } from './disciplina';
export interface Professor {
  id: number;
  registro?: number;
  nome: string;
  sobrenome?: string;
  telefone?: string;
  ativo?: boolean;
  disciplinas?: Disciplina[];
}
