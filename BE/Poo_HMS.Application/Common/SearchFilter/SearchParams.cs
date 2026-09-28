using System;

namespace Poo_HMS.Application.Common.SearchFilter
{
    public class SearchParams
    {
        public string? Query { get; set; }
        public string? SortBy { get; set; }
        public bool SortDescending { get; set; }
    }
}
