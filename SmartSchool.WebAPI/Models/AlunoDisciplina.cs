using System;
using System.Collections.Generic;
namespace SmartSchool.WebAPI.Models
{
    public class AlunoDisciplina
    {
        public AlunoDisciplina() { }
        public AlunoDisciplina(int alunoId, int disciplinaId)
        {
            this.AlunoId = alunoId;
            this.DisciplinaId = disciplinaId;
        }
        public AlunoDisciplina(int alunoId, int disciplinaId, Aluno aluno, Disciplina disciplina)
        {
            this.AlunoId = alunoId;
            this.DisciplinaId = disciplinaId;
            this.Aluno = aluno;
            this.Disciplina = disciplina;
        }
        public DateTime DataIni { get; set; } = DateTime.Now;
        public DateTime? DataFim { get; set; } = null;  
        public int? Nota { get; set; } = null;
        public int AlunoId { get; set; }
        public Aluno Aluno { get; set; }
        public int DisciplinaId { get; set; }
        public Disciplina Disciplina { get; set; }
    }
}
