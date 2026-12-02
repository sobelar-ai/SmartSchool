using System.Collections.Generic;
using System.Linq;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartSchool.WebAPI.Data;
using SmartSchool.WebAPI.Dtos;
using SmartSchool.WebAPI.Models;

namespace SmartSchool.WebAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProfessorController : ControllerBase
    {
        public IRepository _repo;
        public readonly IMapper _mapper;

        public ProfessorController(IRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }

        [HttpGet]
        public IActionResult Get()
        {
            var professores = _repo.GetAllProfessores(true);
            return Ok(_mapper.Map<IEnumerable<ProfessorDto>>(professores));
        }

        // GET: api/professor/7
        [HttpGet("getRegister")]
        public IActionResult getRegister()
        {
           
        return Ok(new ProfessorDto());
            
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
        public IActionResult Post(ProfessorRegistroDto model)
        {
            var professor = _mapper.Map<Professor>(model);
        
            _repo.Add(professor);
        if (!_repo.SaveChanges())
            {
                return BadRequest("Professor não cadastrado");
            }   

                return Created($"/api/professor/{model.Id}", _mapper.Map<ProfessorDto>(professor));
        }

        [HttpPut("{id}")]
        public IActionResult Put(int id, ProfessorRegistroDto model)
        {
            var professor = _repo.GetProfessorById(id, false);
            if (professor== null)
            {
                return BadRequest("Professor não encontrado");
            }

            _mapper.Map(model, professor);
            _repo.Update(professor);
            if (!_repo.SaveChanges())
            {
                return BadRequest("Professor não atualizado");
            }   
            return Created($"/api/professor/{model.Id}", _mapper.Map<ProfessorDto>(professor));
        }

        [HttpPatch("{id}")]
        public IActionResult Patch(int id, ProfessorRegistroDto model)
        {
            var prof = _repo.GetProfessorById(id, false);
            if (prof == null)
            {
                return BadRequest("Professor não encontrado");
            }

            _mapper.Map(model, prof);
            _repo.Update(prof);
            if (!_repo.SaveChanges())
            {
                return BadRequest("Professor não atualizado");
            }
            return Created($"/api/professor/{model.Id}", _mapper.Map<ProfessorDto>(prof));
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
