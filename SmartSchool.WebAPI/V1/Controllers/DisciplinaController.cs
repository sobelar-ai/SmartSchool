using System.Collections.Generic;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using SmartSchool.WebAPI.Data;
using SmartSchool.WebAPI.Models;
using SmartSchool.WebAPI.V1.Dtos;

namespace SmartSchool.WebAPI.V1.Controllers
{
    [ApiController]
    [ApiVersion("1.0")]
    [Route("api/v{version:apiVersion}/[controller]")]
    public class DisciplinaController : ControllerBase
    {
        private readonly IRepository _repo;
        private readonly IMapper _mapper;

        public DisciplinaController(IRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }

        [HttpGet]
        public IActionResult Get()
        {
            var disciplinas = _repo.GetAllDisciplinas(true);
            return Ok(_mapper.Map<IEnumerable<DisciplinaDto>>(disciplinas));
        }

        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var disciplina = _repo.GetDisciplinaById(id, true);
            if (disciplina == null) return BadRequest("Disciplina não encontrada");

            return Ok(_mapper.Map<DisciplinaDto>(disciplina));
        }

        [HttpPost]
        public IActionResult Post(DisciplinaRegistroDto model)
        {
            var disciplina = _mapper.Map<Disciplina>(model);
            if (disciplina.CursoId <= 0) disciplina.CursoId = 1;

            _repo.Add(disciplina);
            if (_repo.SaveChanges())
            {
                return Created($"/api/v1/disciplina/{disciplina.Id}", _mapper.Map<DisciplinaDto>(disciplina));
            }

            return BadRequest("Disciplina não cadastrada");
        }

        [HttpPut("{id}")]
        public IActionResult Put(int id, DisciplinaRegistroDto model)
        {
            var disciplina = _repo.GetDisciplinaById(id, false);
            if (disciplina == null) return BadRequest("Disciplina não encontrada");

            _mapper.Map(model, disciplina);
            if (disciplina.CursoId <= 0) disciplina.CursoId = 1;

            _repo.Update(disciplina);
            if (_repo.SaveChanges())
            {
                return Created($"/api/v1/disciplina/{disciplina.Id}", _mapper.Map<DisciplinaDto>(disciplina));
            }

            return BadRequest("Disciplina não atualizada");
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var disciplina = _repo.GetDisciplinaById(id, false);
            if (disciplina == null) return BadRequest("Disciplina não encontrada");

            _repo.Delete(disciplina);
            if (_repo.SaveChanges())
            {
                return Ok("Disciplina excluída com sucesso");
            }

            return BadRequest("Disciplina não excluída");
        }
    }
}
