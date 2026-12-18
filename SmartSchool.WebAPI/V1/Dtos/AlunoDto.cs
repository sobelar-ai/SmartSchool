using System;
using System.Collections.Generic;

namespace SmartSchool.WebAPI.V1.Dtos
{
    /// <summary> 
    /// Representa um aluno no sistema.
    /// </summary>  
    public class AlunoDto
    {
        public int Id { get; set; }
        public int Matricula { get; set; }        
        public string Nome { get; set; }
        public string Sobrenome { get; set; }
        public string Telefone { get; set; }
        public DateTime DataNasc { get; set; }

        public int Idade { get; set; }
        public DateTime DataIni { get; set; }
        public bool Ativo { get; set; } = true;
        public IEnumerable<string> Cursos { get; set; }
        
    }
}