using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using SmartSchool.WebAPI.Data;
using SmartSchool.WebAPI.Helpers;
using SmartSchool.WebAPI.Models;
using SmartSchool.WebAPI.V1.Dtos;

namespace SmartSchool.WebAPI.V1.Controllers
{
    /// <summary>
    /// Versão 1 do controlador de Alunos. Esta versão é a implementação inicial e pode não incluir todos os recursos disponíveis nas versões posteriores.
    /// </summary>
    [ApiController]
    [ApiVersion("1.0")]
    [Route("api/v{version:apiVersion}/[controller]")]
    public class AlunoController : ControllerBase
    {
        /// <summary>
        /// 
        /// </summary>
        public readonly IRepository _repo;
        /// <summary>
        /// 
        /// </summary>
        public readonly IMapper _mapper;

        /// <summary>
        /// 
        /// </summary>
        /// <param name="repo"></param>
        /// <param name="mapper"></param>
        public AlunoController(IRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }

        /// <summary>
        /// Método responsável por retornar todos os meus alunos
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] PageParams pageParams)
        {
            var alunos = await _repo.GetAllAlunosAsync(pageParams, true);

            var alunosResult = _mapper.Map<IEnumerable<AlunoDto>>(alunos);

            Response.AddPagination(alunos.CurrentPage, alunos.PageSize, alunos.TotalCount, alunos.TotalPages);

            return Ok(alunosResult);
        }

        /// <summary>
        /// Método responsável por retornar apenas 1 Aluno por meio do Código ID
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var aluno = _repo.GetAlunoById(id, false);
            if (aluno == null) return BadRequest("O Aluno não foi encontrado");

            var alunoDto = _mapper.Map<AlunoDto>(aluno);

            return Ok(alunoDto);
        }

        [HttpGet("ByDisciplina/{disciplinaId}")]
        public IActionResult GetByDisciplinaId(int disciplinaId)
        {
            var result = _repo.GetAllAlunosByDisciplinaId(disciplinaId, false);
            return Ok(_mapper.Map<IEnumerable<AlunoDto>>(result));
        }


        /// <summary>
        /// Método responsável para retornar todos os meus alunos (com filtro opcional)
        /// </summary>
        /// <param name="nome"></param>
        /// <param name="sobrenome"></param>
        /// <returns></returns>
        [HttpGet("ByName")]
        public IActionResult GetByName([FromQuery] string nome, [FromQuery] string sobrenome)
        {
            var alunos = _repo.GetAllAlunos(true);

            if (!string.IsNullOrEmpty(nome))
            {
                alunos = alunos.Where(a => a.Nome.ToLower().Contains(nome.ToLower())).ToArray();
            }

            if (!string.IsNullOrEmpty(sobrenome))
            {
                alunos = alunos.Where(a => a.Sobrenome.ToLower().Contains(sobrenome.ToLower())).ToArray();
            }

            return Ok(_mapper.Map<IEnumerable<AlunoDto>>(alunos));
        }

                /// <summary>
        /// Método responsável por retornar todos os alunos de um professor específico
        /// </summary>
        /// <param name="professorId"></param>
        /// <returns></returns>
        [HttpGet("byprofessor/{professorId}")]
        public IActionResult GetByProfessorId(int professorId)
        {
            var alunos = _repo.GetAllAlunos(true)
                .Where(a => a.AlunosDisciplinas != null && 
                            a.AlunosDisciplinas.Any(ad => ad.Disciplina != null && ad.Disciplina.ProfessorId == professorId));

            return Ok(_mapper.Map<IEnumerable<AlunoDto>>(alunos));
        }


        /// <summary>
        /// Método responsável por cadastrar um novo aluno
        /// </summary>
        /// <param name="model"></param>
        /// <returns></returns>
       
    [HttpPost]
    public IActionResult Post(AlunoRegistroDto model)
    {
        var aluno = _mapper.Map<Aluno>(model);

        _repo.Add(aluno);
        if (_repo.SaveChanges())
        {
            // Se nenhuma matrícula foi informada (0), assume o mesmo número do Id gerado
            if (aluno.Matricula <= 0)
            {
                aluno.Matricula = aluno.Id;
                _repo.Update(aluno);
                _repo.SaveChanges();
            }

            return Created($"/api/v1/aluno/{model.Id}", _mapper.Map<AlunoDto>(aluno));
        }

    return BadRequest("Aluno não cadastrado");
    }


        /// <summary>
        /// Método responsável por atualizar todos os dados de um aluno
        /// </summary>
        /// <param name="id"></param>
        /// <param name="model"></param>
        /// <returns></returns>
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
                return BadRequest("Aluno não atualizado");
            }

            return Created($"/api/v1/aluno/{aluno.Id}", _mapper.Map<AlunoDto>(aluno));
        }

        /// <summary>
        /// Método responsável por atualizar parcialmente os dados de um aluno
        /// </summary>
        /// <param name="id"></param>
        /// <param name="model"></param>
        /// <returns></returns>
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

            return Created($"/api/v1/aluno/{aluno.Id}", _mapper.Map<AlunoDto>(aluno));
        }

        /// <summary>
        /// Método responsável verifica status
        /// </summary>
        /// /// <param name="id"></param>
        /// <param name="ativo"></param>
        /// <returns></returns>
        [HttpPatch("{id}/trocarEstado")]
        public IActionResult TrocarEstado(int id, [FromBody] bool ativo)
        {
            var aluno = _repo.GetAlunoById(id, false);
            if (aluno == null)
            {
                return BadRequest("Aluno não encontrado");
            }

            aluno.Ativo = ativo;

            _repo.Update(aluno);
            if (!_repo.SaveChanges())
            {
                return BadRequest("Não foi possível alterar o status do aluno");
            }

            return Ok(new { message = "Status atualizado com sucesso", ativo = aluno.Ativo });
        }

                /// <summary>
        /// Método responsável por excluir definitivamente um aluno
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var aluno = _repo.GetAlunoById(id, false);
            if (aluno == null)
            {
                return BadRequest("Aluno não encontrado");
            }

            _repo.Delete(aluno);
            if (!_repo.SaveChanges())
            {
                return BadRequest("Aluno não excluído");
            }

            return Ok(new { message = "Aluno excluído com sucesso", id = aluno.Id });
        }

    }
}
