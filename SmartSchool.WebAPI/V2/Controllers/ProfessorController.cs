using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks; 
using SmartSchool.WebAPI.Helpers;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using SmartSchool.WebAPI.Data;
using SmartSchool.WebAPI.Models;
using SmartSchool.WebAPI.V2.Dtos;

namespace SmartSchool.WebAPI.V2.Controllers
{
    /// <summary>
    /// versão 1 do controlador de Professores. Esta versão fornece funcionalidades básicas para gerenciar informações de professores.
    /// </summary>
    [ApiController]
    [ApiVersion("2.0")]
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
        public async Task<IActionResult> Get([FromQuery] PageParams pageParams)
        {
            var professores = await _repo.GetAllProfessoresAsync(pageParams, true);
            var professoresResult = _mapper.Map<IEnumerable<ProfessorDto>>(professores);

            Response.AddPagination(professores.CurrentPage, professores.PageSize, professores.TotalCount, professores.TotalPages);

            return Ok(professoresResult);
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

        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var professor = _repo.GetProfessorById(id, true);
            if (professor == null) return BadRequest("O Professor não foi encontrado");

            var professorDto = _mapper.Map<ProfessorDto>(professor);

            return Ok(professorDto);
        }


        /// <summary>
        /// Método responsável por retornar todos os professores de um aluno específico
        /// </summary>
        /// <param name="alunoId"></param>
        /// <returns></returns>
        [HttpGet("byaluno/{alunoId}")]
        public IActionResult GetByAlunoId(int alunoId)
        {
            var Professores = _repo.GetProfessorsByAlunoId(alunoId, true);
            if (Professores == null) return BadRequest("Professores não encontrados");
            {
                return Ok(_mapper.Map<IEnumerable<ProfessorDto>>(Professores));    
            }
            
        }

       /// <summary>
       /// 
       /// </summary>
       /// <param name="model"></param>
       /// <returns></returns>
       [HttpPost]
    public IActionResult Post(ProfessorRegistroDto model)
{
    var professor = _mapper.Map<Professor>(model);

    // Busca os professores existentes para calcular o próximo Registro
    var professores = _repo.GetAllProfessores(false);
    professor.Registro = (professores != null && professores.Any())
        ? professores.Max(p => p.Registro) + 1
        : 1;

    _repo.Add(professor);
    if (!_repo.SaveChanges())
    {
        return BadRequest("Professor não cadastrado");
    }

    return Created($"/api/professor/{professor.Id}", _mapper.Map<ProfessorDto>(professor));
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
    if (professor == null)
    {
        return BadRequest("Professor não encontrado");
    }

    var registroAtual = professor.Registro; // 👈 Preserva o registro atual
    _mapper.Map(model, professor);
    professor.Registro = registroAtual;

    _repo.Update(professor);
    if (!_repo.SaveChanges())
    {
        return BadRequest("Professor não atualizado");
    }
    return Created($"/api/professor/{professor.Id}", _mapper.Map<ProfessorDto>(professor));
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
