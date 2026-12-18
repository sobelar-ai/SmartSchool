using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using SmartSchool.WebAPI.Data;
using SmartSchool.WebAPI.Helpers;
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

        public DisciplinaController(IRepository repo)
        {
            _repo = repo;
        }

        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] PageParams pageParams)
        {
            var disciplinas = await _repo.GetAllDisciplinasAsync(pageParams, true);

            Response.AddPagination(
                disciplinas.CurrentPage,
                disciplinas.PageSize,
                disciplinas.TotalCount,
                disciplinas.TotalPages
            );

            return Ok(disciplinas);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var disciplina = await _repo.GetDisciplinaByIdAsync(id, true);
            if (disciplina == null) return BadRequest("A Disciplina não foi encontrada.");

            return Ok(disciplina);
        }

        [HttpPost]
        public IActionResult Post(Disciplina disciplina)
        {
            _repo.Add(disciplina);
            if (_repo.SaveChanges())
            {
                return Created($"/api/v1/disciplina/{disciplina.Id}", disciplina);
            }

            return BadRequest("Disciplina não cadastrada.");
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Disciplina disciplina)
        {
            var disc = await _repo.GetDisciplinaByIdAsync(id);
            if (disc == null) return BadRequest("Disciplina não encontrada.");

            disciplina.Id = id;
            _repo.Update(disciplina);
            if (_repo.SaveChanges())
            {
                return Ok(disciplina);
            }

            return BadRequest("Disciplina não atualizada.");
        }

        [HttpPatch("{id}/trocarEstado")]
        public async Task<IActionResult> TrocarEstado(int id, TrocaEstadoDto trocaEstado)
        {
            var disc = await _repo.GetDisciplinaByIdAsync(id);
            if (disc == null) return BadRequest("Disciplina não encontrada.");

            disc.Ativo = trocaEstado.Estado;
            _repo.Update(disc);
            if (_repo.SaveChanges())
            {
                return Ok(new { message = "Estado atualizado com sucesso." });
            }

            return BadRequest("Estado da disciplina não atualizado.");
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var disc = await _repo.GetDisciplinaByIdAsync(id);
            if (disc == null) return BadRequest("Disciplina não encontrada.");

            _repo.Delete(disc);
            if (_repo.SaveChanges())
            {
                return Ok(new { message = "Disciplina deletada." });
            }

            return BadRequest("Disciplina não deletada.");
        }

        [HttpPost("{id}/matricular/{alunoId}")]
        public async Task<IActionResult> MatricularAluno(int id, int alunoId)
        {
            var disc = await _repo.GetDisciplinaByIdAsync(id);
            if (disc == null) return BadRequest("Disciplina não encontrada.");

            var vinculoExistente = await _repo.GetAlunoDisciplinaAsync(id, alunoId);
            if (vinculoExistente != null) return BadRequest("O aluno já está matriculado nesta disciplina.");

            var alunoDisciplina = new AlunoDisciplina
            {
                DisciplinaId = id,
                AlunoId = alunoId,
                DataIni = DateTime.Now
            };

            _repo.Add(alunoDisciplina);
            if (_repo.SaveChanges())
            {
                return Ok(new { message = "Aluno matriculado com sucesso!" });
            }

            return BadRequest("Não foi possível matricular o aluno.");
        }

        [HttpDelete("{id}/desmatricular/{alunoId}")]
        public async Task<IActionResult> DesmatricularAluno(int id, int alunoId)
        {
            var vinculo = await _repo.GetAlunoDisciplinaAsync(id, alunoId);
            if (vinculo == null) return BadRequest("Matrícula não encontrada nesta disciplina.");

            _repo.Delete(vinculo);
            if (_repo.SaveChanges())
            {
                return Ok(new { message = "Aluno removido da disciplina com sucesso!" });
            }

            return BadRequest("Não foi possível remover o aluno da disciplina.");
        }
    }

    public class TrocaEstadoDto
    {
        public bool Estado { get; set; }
    }
}
