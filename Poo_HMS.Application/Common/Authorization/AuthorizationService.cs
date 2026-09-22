using System;
using Poo_HMS.Application.Common.Authentication;

namespace Poo_HMS.Application.Common.Authorization
{
    public class AuthorizationService : IAuthorizationService
    {
        private readonly ICurrentUserService _currentUser;

        public AuthorizationService(ICurrentUserService currentUser)
        {
            _currentUser = currentUser;
        }

        public void EnsureInRole(string role)
        {
            if (!HasRole(role))
                throw new UnauthorizedAccessException($"User must be in role '{role}'.");
        }

        public bool HasRole(string role)
        {
            return _currentUser.IsInRole(role);
        }
    }
}
