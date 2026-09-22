using System;

namespace Poo_HMS.Application.Common.Validation
{
    public static class Validator
    {
        public static void NotNull(object? value, string name)
        {
            if (value is null) throw new ValidationException($"{name} must not be null.");
        }

        public static void NotEmpty(string? value, string name)
        {
            if (string.IsNullOrWhiteSpace(value)) throw new ValidationException($"{name} must not be empty.");
        }

        public static void Positive(int value, string name)
        {
            if (value <= 0) throw new ValidationException($"{name} must be positive.");
        }

        public static void Positive(decimal value, string name)
        {
            if (value <= 0) throw new ValidationException($"{name} must be positive.");
        }
    }
}
