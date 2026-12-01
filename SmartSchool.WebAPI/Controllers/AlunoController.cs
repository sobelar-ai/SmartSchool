using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartSchool.WebAPI.Data;
using SmartSchool.WebAPI.Models;

namespace SmartSchool.WebAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AlunoController : ControllerBase
    {

        public readonly IRepository _repo;

        public AlunoController(IRepository repo)
        {
            _repo = repo;
        }


        [HttpGet]
        public IActionResult Get()
        {
            var result = _repo.GetAllAlunos(true);
            return Ok(result);
        }
        //api/aluno/byid
         [HttpGet("{id}")]
        public IActionResult GetByid(int id)
        {
            var aluno = _repo.GetAlunoById(id, false);
            if (aluno == null)
            {
                return BadRequest("Aluno não encontrado");
            }
            return Ok(aluno);
        }
       /*   //api/aluno/nome
         [HttpGet("ByName")]
        public IActionResult GetByName(string nome,string sobrenome)
        {
            var aluno = _context.Alunos.FirstOrDefault(a => a.Nome.Contains(nome) && a.Sobrenome.Contains(sobrenome));
            if (aluno == null)
            {
                return BadRequest("Aluno não encontrado");
            }
            return Ok(aluno);
        } */
     [HttpPost]
        public IActionResult Post(Aluno aluno)
        {
        _repo.Add(aluno);
        if (!_repo.SaveChanges())
            {
                return BadRequest("Aluno não cadastrado");
            }   

                return Ok(aluno);
        }
    
     [HttpPut("{id}")]
        public IActionResult Put(int id, Aluno aluno)
        {
            var alu = _repo.GetAlunoById(id, false);
            if (alu == null)
            {
                return BadRequest("Aluno não encontrado");
            }

            _repo.Update(aluno);
            if (!_repo.SaveChanges())
            {
                return BadRequest("Aluno não cadastrado");
            }   

                return Ok(aluno);
        }

        [HttpPatch("{id}")]
        public IActionResult Patch(int id, Aluno aluno)
        {
            var alu = _repo.GetAlunoById(id, false);
           _repo.Update(aluno);
           if (!_repo.SaveChanges())
            {
                return BadRequest("Aluno não cadastrado");
            }   

                return Ok(aluno);
        }
     [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var alu = _repo.GetAlunoById(id, false);
           
           _repo.Delete(alu);
            if (!_repo.SaveChanges())
            {
                return BadRequest("Aluno não excluido");
            }   

                return Ok("Aluno excluido com sucesso");
        }
        
    }
}
