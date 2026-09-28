using System;
using System.Linq;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace Poo_HMS.Application.Common.Pagination
{
    public static class PaginationExtensions
    {
        public static PagedResult<T> ToPagedResult<T>(this IQueryable<T> query, int page, int pageSize)
        {
            var p = Math.Max(1, page);
            var s = Math.Max(1, pageSize);
            var total = query.Count();
            var items = query.Skip((p - 1) * s).Take(s).ToList();
            return new PagedResult<T>
            {
                Items = items,
                Page = p,
                PageSize = s,
                TotalCount = total
            };
        }

        public static PagedResult<T> ToPagedResult<T>(this IEnumerable<T> source, int page, int pageSize)
        {
            var q = source.AsQueryable();
            return q.ToPagedResult(page, pageSize);
        }
    }
}
