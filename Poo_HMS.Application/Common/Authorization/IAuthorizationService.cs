using System;

namespace Poo_HMS.Application.Common.Authorization
{
    public interface IAuthorizationService
    {
        void EnsureInRole(string role);
        bool HasRole(string role);
    }
}
