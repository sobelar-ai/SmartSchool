using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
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
    public class AlunoController : ControllerBase
    {
        public readonly IRepository _repo;
        public readonly IMapper _mapper;

        public AlunoController(IRepository repo, IMapper mapper )
        {
            _repo = repo;
            _mapper = mapper; // <--- Adicione esta linha!
        }

        [HttpGet]
        public IActionResult Get()
        {
            var alunos = _repo.GetAllAlunos(true);

            return Ok(_mapper.Map<IEnumerable<AlunoDto>>(alunos));
           
        }

         //api/aluno/byid
         [HttpGet("getRegister")]
        public IActionResult getRegister()
        {
            return Ok(new AlunoRegistroDto());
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
        public IActionResult Post(AlunoRegistroDto model)
        {
            var aluno = _mapper.Map<Aluno>(model);
        
        _repo.Add(aluno);
        if (!_repo.SaveChanges())
            {
                return BadRequest("Aluno não cadastrado");
            }   

                return Created($"/api/aluno/{model.Id}", _mapper.Map<AlunoDto>(aluno));
        }
    
     [HttpPut("{id}")]
        public IActionResult Put(int id, AlunoRegistroDto model)
        {
            var aluno = _repo.GetAlunoById(id, false);
            if (aluno == null)
            {
                return BadRequest("Aluno não encontrado");
            }

            _mapper.Map(model, aluno);

            _repo.Update(aluno);
            if (!_repo.SaveChanges())
            {
                return BadRequest("Aluno não cadastrado");
            }   

                return Created($"/api/aluno/{model.Id}", _mapper.Map<AlunoDto>(aluno));
        }
        [HttpPatch("{id}")]
        public IActionResult Patch(int id, AlunoRegistroDto model)
        {
            var aluno = _repo.GetAlunoById(id, false);
            if (aluno == null)
            {
                return BadRequest("Aluno não encontrado");
            }

            _mapper.Map(model, aluno);

            _repo.Update(aluno);
            if (!_repo.SaveChanges())
            {
                return BadRequest("Aluno não atualizado");
            }   

                return Created($"/api/aluno/{model.Id}", _mapper.Map<AlunoDto>(aluno));
        }
     [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var aluno = _repo.GetAlunoById(id, false);
           
           _repo.Delete(aluno);
            if (!_repo.SaveChanges())
            {
                return BadRequest("Aluno não excluido");
            }   

                return Ok("Aluno excluido com sucesso");
        }
        
    }
}
