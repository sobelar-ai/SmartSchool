export interface Aluno {
  id: number;
  nome: string;
  sobrenome: string;
  telefone: string;
  matricula?: number;
  dataNasc?: Date | string;
  idade?: number;
  ativo: boolean;
}
