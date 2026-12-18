using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SmartSchool.WebAPI.Helpers;
using SmartSchool.WebAPI.Models;

namespace SmartSchool.WebAPI.Data
{
    public class Repository : IRepository
    {
        private readonly SmartContext _context;

        public Repository(SmartContext context)
        {
            _context = context;
        }

        public void Add<T>(T entity) where T : class
        {
             _context.Add(entity);
        }

        public void Update<T>(T entity) where T : class
        {
            _context.Update(entity);
        }

        public void Delete<T>(T entity) where T : class
        {
            _context.Remove(entity);
        }

        public bool SaveChanges()
        {
           return (_context.SaveChanges() > 0);
        }

        public Aluno[] GetAllAlunos(bool includeProfessor = false)
        {
            IQueryable<Aluno> query = _context.Alunos;

            if (includeProfessor)
            {
                query = query.Include(a => a.AlunosDisciplinas)
                             .ThenInclude(ad => ad.Disciplina)
                             .ThenInclude(d => d.Professor);
            }   

            query = query.AsNoTracking().OrderBy(a => a.Id);

            return query.ToArray();
        }
        public async Task<PageList<Aluno>> GetAllAlunosAsync(PageParams pageParams,
                                            bool includeProfessor = false)
        {
            IQueryable<Aluno> query = _context.Alunos
                .Include(a => a.AlunosDisciplinas)
                    .ThenInclude(ad => ad.Disciplina)
                        .ThenInclude(d => d.Curso);

            if (includeProfessor)
            {
                query = query.Include(a => a.AlunosDisciplinas)
                             .ThenInclude(ad => ad.Disciplina)
                                 .ThenInclude(d => d.Professor);
            }   

            query = query.AsNoTracking().OrderBy(a => a.Id);


            if (!string.IsNullOrEmpty(pageParams.Nome))
            {
                query = query.Where(aluno => aluno.Nome
                                                  .ToUpper()
                                                  .Contains(pageParams.Nome.ToUpper()) ||
                                             aluno.Sobrenome
                                                  .ToUpper()
                                                  .Contains(pageParams.Nome.ToUpper()));
            }
            if (pageParams.Matricula > 0)
            {
                query = query.Where(aluno => aluno.Matricula == pageParams.Matricula);
            }
          
           if (!string.IsNullOrEmpty(pageParams.Ativo))
                {
                    bool isAtivo = pageParams.Ativo.ToLower() == "true" || pageParams.Ativo == "1";
                    query = query.Where(aluno => aluno.Ativo == isAtivo);
                }
            // 2. Ordenação dinâmica
                query = pageParams.OrderBy?.ToLower() switch
                {
                    "nome" => query.OrderBy(a => a.Nome),
                    "nome_desc" => query.OrderByDescending(a => a.Nome),
                    "matricula" => query.OrderBy(a => a.Matricula),
                    "matricula_desc" => query.OrderByDescending(a => a.Matricula),
                    "id_desc" => query.OrderByDescending(a => a.Id),
                    _ => query.OrderBy(a => a.Id) // Padrão caso não informe ou digite algo inválido
                };


            return await PageList<Aluno>.CreateAsync(query, pageParams.PageNumber, pageParams.PageSize);
        }
        public Aluno[] GetAllAlunosByDisciplina(int disciplinaId, bool includeProfessor = false)
        {
            IQueryable<Aluno> query = _context.Alunos;

            if (includeProfessor)
            {
                query = query.Include(a => a.AlunosDisciplinas)
                             .ThenInclude(ad => ad.Disciplina)
                             .ThenInclude(d => d.Professor);
            }   

            query = query.AsNoTracking().OrderBy(a => a.Id)
                         .Where(aluno => aluno.AlunosDisciplinas.Any(ad => ad.DisciplinaId == disciplinaId));   

            return query.ToArray();
        }

        public Aluno GetAlunoById(int alunoId, bool includeProfessor = false)
        {
            IQueryable<Aluno> query = _context.Alunos;

            if (includeProfessor)
            {
                query = query.Include(a => a.AlunosDisciplinas)
                             .ThenInclude(ad => ad.Disciplina)
                             .ThenInclude(d => d.Professor);
            }   

            query = query.AsNoTracking().OrderBy(a => a.Id)
                         .Where(aluno => aluno.Id == alunoId);

            return query.FirstOrDefault();
        }
        public Aluno[] GetAllAlunosByDisciplinaId(int disciplinaId, bool includeProfessor = false)
        {
            IQueryable<Aluno> query = _context.Alunos;

            if (includeProfessor)
            {
                query = query.Include(a => a.AlunosDisciplinas)
                            .ThenInclude(ad => ad.Disciplina)
                            .ThenInclude(d => d.Professor);
            }

            query = query.AsNoTracking()
                        .OrderBy(a => a.Id)
                        .Where(aluno => aluno.AlunosDisciplinas.Any(ad => ad.DisciplinaId == disciplinaId));

            return query.ToArray();
        }


        public Professor[] GetAllProfessores(bool includeAlunos = false)
        {
            IQueryable<Professor> query = _context.Professores;

            if (includeAlunos)
            {
                query = query.Include(a => a.Disciplinas)
                             .ThenInclude(ad => ad.AlunosDisciplinas)
                             .ThenInclude(d => d.Aluno);
            }

            query = query.AsNoTracking().OrderBy(a => a.Id);

            return query.ToArray();
        }
        public async Task<PageList<Professor>> GetAllProfessoresAsync(PageParams pageParams, bool includeAlunos = false)
{
    IQueryable<Professor> query = _context.Professores;

    if (includeAlunos)
    {
        query = query.Include(p => p.Disciplinas)
                     .ThenInclude(d => d.AlunosDisciplinas)
                     .ThenInclude(ad => ad.Aluno);
    }

    query = query.AsNoTracking().OrderBy(p => p.Id);

    if (!string.IsNullOrEmpty(pageParams.Nome))
    {
        query = query.Where(prof => prof.Nome.ToUpper().Contains(pageParams.Nome.ToUpper()) ||
                                    prof.Sobrenome.ToUpper().Contains(pageParams.Nome.ToUpper()));
    }

    if (!string.IsNullOrEmpty(pageParams.Ativo))
    {
        bool isAtivo = pageParams.Ativo.ToLower() == "true" || pageParams.Ativo == "1";
        query = query.Where(prof => prof.Ativo == isAtivo);
    }

    return await PageList<Professor>.CreateAsync(query, pageParams.PageNumber, pageParams.PageSize);
}


        public Professor[] GetAllProfessoresByDisciplinaId(int disciplinaId, bool includeAlunos = false)
        {
             IQueryable<Professor> query = _context.Professores;

            if (includeAlunos)
            {
                query = query.Include(a => a.Disciplinas)
                             .ThenInclude(ad => ad.AlunosDisciplinas)
                             .ThenInclude(d => d.Aluno);
            }

            query = query.AsNoTracking().OrderBy(a => a.Id)
                         .Where(aluno => aluno.Disciplinas.Any(ad => ad.Id == disciplinaId));

            return query.ToArray();
        }

        public Professor GetProfessorById(int professorId, bool includeAlunos = false)
        {
            IQueryable<Professor> query = _context.Professores;

            if (includeAlunos)
            {
                query = query.Include(a => a.Disciplinas)
                             .ThenInclude(ad => ad.AlunosDisciplinas)
                             .ThenInclude(d => d.Aluno);
            }

            query = query.AsNoTracking().OrderBy(a => a.Id)
                         .Where(professor => professor.Id == professorId);

            return query.FirstOrDefault();
        }
        public Professor[] GetProfessorsByAlunoId(int alunoId, bool includeAlunos = false)
{
    IQueryable<Professor> query = _context.Professores;

    if (includeAlunos)
    {
        query = query.Include(p => p.Disciplinas)
                     .ThenInclude(d => d.AlunosDisciplinas)
                     .ThenInclude(ad => ad.Aluno);
    }

    query = query.AsNoTracking()
                 .OrderBy(p => p.Id)
                 .Where(professor => professor.Disciplinas.Any(
                     d => d.AlunosDisciplinas.Any(ad => ad.AlunoId == alunoId)
                 ));

    return query.ToArray();
}


        public Disciplina[] GetAllDisciplinas(bool includeProfessor = false)
        {
            IQueryable<Disciplina> query = _context.Disciplinas;

            if (includeProfessor)
            {
                query = query.Include(d => d.Professor);
            }

            query = query.AsNoTracking().OrderBy(d => d.Id);

            return query.ToArray();
        }

        public Disciplina GetDisciplinaById(int disciplinaId, bool includeProfessor = false)
        {
            IQueryable<Disciplina> query = _context.Disciplinas;

            if (includeProfessor)
            {
                query = query.Include(d => d.Professor);
            }

            query = query.AsNoTracking()
                         .OrderBy(d => d.Id)
                         .Where(d => d.Id == disciplinaId);

            return query.FirstOrDefault();
        }

        public async Task<PageList<Disciplina>> GetAllDisciplinasAsync(PageParams pageParams, bool includeProfessor = false)
        {
            IQueryable<Disciplina> query = _context.Disciplinas;

            if (includeProfessor)
            {
                query = query.Include(d => d.Professor);
            }

            query = query.AsNoTracking().OrderBy(d => d.Id);

            if (!string.IsNullOrEmpty(pageParams.Nome))
            {
                query = query.Where(d => d.Nome.ToUpper().Contains(pageParams.Nome.ToUpper()));
            }

            if (!string.IsNullOrEmpty(pageParams.Ativo))
            {
                bool ativoBool = bool.Parse(pageParams.Ativo);
                query = query.Where(d => d.Ativo == ativoBool);
            }
             return await PageList<Disciplina>.CreateAsync(query, pageParams.PageNumber, pageParams.PageSize);
            }

        public async Task<Disciplina> GetDisciplinaByIdAsync(int disciplinaId, bool includeProfessor = false)
        {
            IQueryable<Disciplina> query = _context.Disciplinas;

            if (includeProfessor)
            {
                query = query.Include(d => d.Professor);
            }

            query = query.AsNoTracking()
                        .OrderBy(d => d.Id)
                        .Where(d => d.Id == disciplinaId);

            return await query.FirstOrDefaultAsync();
        }
        public async Task<Curso[]> GetAllCursosAsync()
        {
            IQueryable<Curso> query = _context.Cursos;
            query = query.AsNoTracking().OrderBy(c => c.Id);
            return await query.ToArrayAsync();
        }
        public async Task<AlunoDisciplina> GetAlunoDisciplinaAsync(int disciplinaId, int alunoId)
        {
            return await _context.AlunosDisciplinas
                .AsNoTracking()
                .FirstOrDefaultAsync(ad => ad.DisciplinaId == disciplinaId && ad.AlunoId == alunoId);
        }


    }
}