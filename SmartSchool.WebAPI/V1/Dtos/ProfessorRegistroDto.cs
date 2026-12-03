using System;

namespace SmartSchool.WebAPI.V1.Dtos
{
    /// <summary>
    ///     </summary>
    public class ProfessorRegistroDto
    { public int Id { get; set; }
        public int Matricula { get; set; }        
        public string Nome { get; set; }
        public string Sobrenome { get; set; }
        public string Telefone { get; set; }
        public DateTime DataNasc { get; set; }
        public DateTime DataIni { get; set; } = DateTime.Now;
        public DateTime? DataFim { get; set; } = null;
        public int Registro { get; set; }
        public bool Ativo { get; set; } = true;
      
    }
}