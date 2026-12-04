using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace SmartSchool.WebAPI.Helpers
{
    public static class Extensions
    {
        public static void AddPagination(this HttpResponse response, int currentPage, int itemsPerPage, int totalItems, int totalPages)
        {
            var paginationHeader = new PaginationHeader(currentPage, itemsPerPage, totalItems, totalPages);
            
            var camelCaseFormatter = new System.Text.Json.JsonSerializerOptions();
                camelCaseFormatter.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
           
            response.Headers.Add("Pagination", System.Text.Json.JsonSerializer.Serialize(paginationHeader, camelCaseFormatter));
            response.Headers.Add("Access-Control-Expose-Headers", "Pagination");
        }
    }
}