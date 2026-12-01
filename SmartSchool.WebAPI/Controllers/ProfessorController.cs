using System.Linq;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartSchool.WebAPI.Data;
using SmartSchool.WebAPI.Models;

namespace SmartSchool.WebAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProfessorController : ControllerBase
    {
        public IRepository _repo;

        public ProfessorController(IRepository repo)
        {
            _repo = repo;
        }

        [HttpGet]
        public IActionResult Get()
        {
            var result = _repo.GetAllProfessores(true);
            return Ok(result);
        }

        // GET: api/professor/7
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var professor = _repo.GetProfessorById(id, false);
            if (professor == null)
            {
                return NotFound("Professor não encontrado");
            }
            return Ok(professor);
        }

       /*  // GET: api/professor/ByName?nome=Silvio
        [HttpGet("ByName")]
        public IActionResult GetByName(string nome)
        {
            if (string.IsNullOrWhiteSpace(nome))
            {
                return BadRequest("O parâmetro 'nome' é obrigatório.");
            }

            var professor = _repo.GetAllProfessores(false).FirstOrDefault(a => a.Nome.Contains(nome));
            if (professor == null)
            {
                return NotFound("Professor não encontrado");
            }
            return Ok(professor);
        } */

        [HttpPost]
        public IActionResult Post(Professor professor)
        {
            _repo.Add(professor);
        if (!_repo.SaveChanges())
            {
                return BadRequest("Professor não cadastrado");
            }   

                return Ok(professor);
        }

        [HttpPut("{id}")]
        public IActionResult Put(int id, Professor professor)
        {
            var prof = _repo.GetProfessorById(id, false);
            if (prof == null)
            {
                return NotFound("Professor não encontrado");
            }

            professor.Id = id;
            _repo.Update(professor);
            _repo.SaveChanges();
            return Ok(professor);
        }

        [HttpPatch("{id}")]
        public IActionResult Patch(int id, Professor professor)
        {
            var prof = _repo.GetProfessorById(id, false);
            if (prof == null)
            {
                return NotFound("Professor não encontrado");
            }

            professor.Id = id;
            _repo.Update(professor);
            _repo.SaveChanges();
            return Ok(professor);
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var professor = _repo.GetProfessorById(id, false);
            if (professor == null)
            {
                return NotFound("Professor não encontrado");
            }

            _repo.Delete(professor);
            _repo.SaveChanges();
            return Ok("Professor removido com sucesso");
        }
    }
}
