using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SmartSchool.WebAPI.Dtos
{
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