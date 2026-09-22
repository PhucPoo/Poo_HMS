using System;

namespace Poo_HMS.Application.Common.Time
{
    public interface IDateTimeProvider
    {
        DateTime UtcNow { get; }
        DateOnly Today { get; }
    }
}
