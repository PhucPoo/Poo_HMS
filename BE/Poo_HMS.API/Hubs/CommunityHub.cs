using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Poo_HMS.API.Hubs;

[Authorize]
public sealed class CommunityHub : Hub
{
}
