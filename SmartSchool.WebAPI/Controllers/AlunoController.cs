using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using SmartSchool.WebAPI.Models;

namespace SmartSchool.WebAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AlunoController : ControllerBase
    {
        public List<Aluno> Alunos = new List<Aluno>()
        {
            new Aluno() { Id = 1, Nome = "Marcos", Sobrenome = "Almeida", Telefone = "123456789" },
            new Aluno() { Id = 2, Nome = "Marta", Sobrenome = "Kente", Telefone = "987654321" },
            new Aluno() { Id = 3, Nome = "Laura", Sobrenome = "Maria", Telefone = "555555555" },
        };
        public AlunoController(){}

        [HttpGet]
        public IActionResult Get()
        {
            return Ok(Alunos);
        }
        //api/aluno/byid
         [HttpGet("byId/{id}")]
        public IActionResult GetByid(int id)
        {
            var aluno = Alunos.FirstOrDefault(a => a.Id == id);
            if (aluno == null)
            {
                return BadRequest("Aluno não encontrado");
            }
            return Ok(aluno);
        }
         //api/aluno/nome
         [HttpGet("ByName")]
        public IActionResult GetByName(string nome,string sobrenome)
        {
            var aluno = Alunos.FirstOrDefault(a => a.Nome.Contains(nome) && a.Sobrenome.Contains(sobrenome));
            if (aluno == null)
            {
                return BadRequest("Aluno não encontrado");
            }
            return Ok(aluno);
        }
     [HttpPost]
        public IActionResult Post(Aluno aluno)
        {
            return Ok(aluno);
        }
    
     [HttpPut("{id}")]
        public IActionResult Put(int id, Aluno aluno)
        {
            return Ok(aluno);
        }

        [HttpPatch("{id}")]
        public IActionResult Patch(int id, Aluno aluno)
        {
            return Ok(aluno);
        }
     [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            return Ok();
        }
    }
}
