using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class UserRepository : Repository<User>, IUserRepository
{
    public UserRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByEmailAsync - Find a user by unique email
    public async Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(
            u => u.Email == email,
            cancellationToken);
    }

    // function GetByPhoneAsync - Find a user by phone number
    public async Task<User?> GetByPhoneAsync(string phone, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(
            u => u.Phone == phone,
            cancellationToken);
    }

    // function EmailExistsAsync - Check whether the email is already registered
    public async Task<bool> EmailExistsAsync(string email, CancellationToken cancellationToken = default)
    {
        return await _dbSet.AnyAsync(u => u.Email == email, cancellationToken);
    }

    // function GetByIdWithRoleAsync - Load a user with their role by user id
    public async Task<User?> GetByIdWithRoleAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.UserID == userId, cancellationToken);
    }

    // function GetByEmailWithRoleAsync - Load a user with their role by email (login)
    public async Task<User?> GetByEmailWithRoleAsync(string email, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Email == email, cancellationToken);
    }
}
