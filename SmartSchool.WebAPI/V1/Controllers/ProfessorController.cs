using System.Collections.Generic;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using SmartSchool.WebAPI.Data;
using SmartSchool.WebAPI.Models;
using SmartSchool.WebAPI.V1.Dtos;

namespace SmartSchool.WebAPI.V1.Controllers
{
    /// <summary>
    /// versão 1 do controlador de Professores. Esta versão fornece funcionalidades básicas para gerenciar informações de professores.
    /// </summary>
    [ApiController]
    [ApiVersion("1.0")]
    [Route("api/v{version:apiVersion}/[controller]")]
    
        public class ProfessorController : ControllerBase
    {
        /// <summary>
        /// 
        /// </summary>
        public IRepository _repo;
        /// <summary>
        /// 
        /// </summary>
        public readonly IMapper _mapper;
        /// <summary>
        /// 
        /// </summary>
        /// <param name="repo"></param>
        /// <param name="mapper"></param>
        public ProfessorController(IRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }
        /// <summary>
        /// 
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        public IActionResult Get()
        {
            var professores = _repo.GetAllProfessores(true);
            return Ok(_mapper.Map<IEnumerable<ProfessorDto>>(professores));
        }

        /// <summary>
        /// 
        /// </summary>
        /// <returns></returns>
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
       /// <summary>
       /// 
       /// </summary>
       /// <param name="model"></param>
       /// <returns></returns>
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
        /// <summary>
        /// 
        /// </summary>
        /// <param name="id"></param>
        /// <param name="model"></param>
        /// <returns></returns>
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
        /// <summary>
        /// 
        /// </summary>
        /// <param name="id"></param>
        /// <param name="model"></param>
        /// <returns></returns>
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
        /// <summary>
        /// 
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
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
