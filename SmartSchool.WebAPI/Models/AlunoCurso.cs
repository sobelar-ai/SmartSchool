using System;
using System.Collections.Generic;
namespace SmartSchool.WebAPI.Models
{
    public class AlunoCurso
    {
        public AlunoCurso() { }
        public AlunoCurso(int alunoId, int cursoId)
        {
            this.AlunoId = alunoId;
            this.CursoId = cursoId;
        }
        public AlunoCurso(int alunoId, int cursoId, Aluno aluno, Curso curso)
        {
            this.AlunoId = alunoId;
            this.CursoId = cursoId;
            this.Aluno = aluno;
            this.Curso = curso;
        }
        public DateTime DataIni { get; set; } = DateTime.Now;
        public DateTime? DataFim { get; set; } = null;  
        public int? Nota { get; set; } = null;
        public int AlunoId { get; set; }
        public int CursoId { get; }
        public Aluno Aluno { get; set; }
        public Curso Curso { get; }
        public int DisciplinaId { get; set; }
        public Disciplina Disciplina { get; set; }
    }
}
