namespace SmartSchool.WebAPI.V1.Dtos
{
    public class DisciplinaRegistroDto
    {
        public int Id { get; set; }
        public string Nome { get; set; }
        public int CargaHoraria { get; set; }
        public int? PrerequisitoId { get; set; }
        public int ProfessorId { get; set; }
        public int CursoId { get; set; } = 1; // Valor padrão 1 para evitar erro de chave estrangeira se o front não enviar
    }
}
