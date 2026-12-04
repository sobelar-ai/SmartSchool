namespace SmartSchool.WebAPI.Helpers
{
    public class PageParams
    {
        public const int MaxPageSize = 50;
        private int _pageSize = 10; // <-- O valor padrão 10 deve ficar aqui

        public int PageNumber { get; set; } = 1;

        public int PageSize
        {
            get { return _pageSize; }
            set { _pageSize = (value > MaxPageSize) ? MaxPageSize : value; }
        }
 

    public int? Matricula { get; set; } = null;
    public string Nome { get; set; } = string.Empty;
    public string Ativo { get; set; } = null;

// Nova propriedade para ordenação
    public string OrderBy { get; set; } = "id"; 
}
}
