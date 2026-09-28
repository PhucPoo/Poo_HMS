using System;

namespace Poo_HMS.Application.Common.Validation
{
    public class ValidationException : Exception
    {
        public ValidationException(string message) : base(message) { }
    }
}
