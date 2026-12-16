namespace SmartSchool.WebAPI.V2.Dtos
{
    public class DisciplinaDto
    {
        public int Id { get; set; }
        public string Nome { get; set; }
        public int CargaHoraria { get; set; }
        public int? PrerequisitoId { get; set; }
        public int ProfessorId { get; set; }
        public ProfessorDto Professor { get; set; }
        public int CursoId { get; set; }
    }
}
