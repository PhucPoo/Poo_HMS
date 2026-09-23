
using System;

namespace Poo_HMS.Application.Common.Authentication
{
    public interface ICurrentUserService
    {
        int? GetUserId();
        string? GetUserName();
        bool IsInRole(string role);
    }
}
