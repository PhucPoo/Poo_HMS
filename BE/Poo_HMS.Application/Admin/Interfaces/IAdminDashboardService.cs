using Poo_HMS.Application.Admin.DTOs;

namespace Poo_HMS.Application.Admin.Interfaces;

public interface IAdminDashboardService
{
    Task<AdminDashboardResultDto> GetMetricsAsync(CancellationToken cancellationToken = default);
    Task<AdminDashboardResultDto> GetTopUsedFoodsAsync(int count = 3, CancellationToken cancellationToken = default);
}
