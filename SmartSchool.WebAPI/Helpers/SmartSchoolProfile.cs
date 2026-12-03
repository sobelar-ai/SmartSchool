using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using SmartSchool.WebAPI.Models;

namespace SmartSchool.WebAPI.Helpers
{
    public class SmartSchoolProfile : Profile
    {
        public SmartSchoolProfile()
        {
            // Mapeamentos V1
            CreateMap<Aluno, V1.Dtos.AlunoDto>()
                .ForMember(
                    dest => dest.Idade,
                    opt => opt.MapFrom(src => src.DataNasc.GetCurrentAge())
                );
            CreateMap<V1.Dtos.AlunoDto, Aluno>();
            
            CreateMap<Aluno, V1.Dtos.AlunoRegistroDto>();
            CreateMap<V1.Dtos.AlunoRegistroDto, Aluno>()
                .ForMember(dest => dest.Id, opt => opt.Ignore());

            CreateMap<Professor, V1.Dtos.ProfessorDto>().ReverseMap();
            CreateMap<V1.Dtos.ProfessorRegistroDto, Professor>()
                .ForMember(dest => dest.Id, opt => opt.Ignore());

            // Mapeamentos V2
            CreateMap<Aluno, V2.Dtos.AlunoDto>()
                .ForMember(
                    dest => dest.Idade, 
                    opt => opt.MapFrom(src => src.DataNasc.GetCurrentAge())
                );
            CreateMap<V2.Dtos.AlunoDto, Aluno>();
            
            CreateMap<Aluno, V2.Dtos.AlunoRegistroDto>();
            CreateMap<V2.Dtos.AlunoRegistroDto, Aluno>()
                .ForMember(dest => dest.Id, opt => opt.Ignore());
        }
    }
}
