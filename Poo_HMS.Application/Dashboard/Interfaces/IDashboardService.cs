using Poo_HMS.Application.Dashboard.DTOs;

namespace Poo_HMS.Application.Dashboard.Interfaces;

public interface IDashboardService
{
    Task<DashboardResultDto<UserDashboardDto>> GetUserDashboardAsync(int userId, CancellationToken cancellationToken = default);

    Task<DashboardResultDto<AdminDashboardDto>> GetAdminDashboardAsync(CancellationToken cancellationToken = default);
}
