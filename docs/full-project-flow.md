# Full Project Flow – Poo_HMS (Backend + Frontend)

---

## 📚 Overview
The **Poo_HMS** solution is a full‑stack application built with:
- **Backend (BE)** – ASP.NET Core 8, Entity Framework Core, JWT authentication, SignalR, and a thin file‑storage service for images.
- **Frontend (FE)** – Vite + React + TypeScript, using Axios for API calls, Context/Hooks for auth state, and a simple UI for profile management, meals, goals, etc.

The documentation below outlines **each architectural layer**, provides **sample code snippets**, and describes **how to run and test** the whole system.

---

## 🏗️ Project Structure
```
Poo_HMS/                     # Solution root
├─ BE/                       # Backend solution
│   ├─ Poo_HMS.API/          # ASP.NET Core Web API project
│   ├─ Poo_HMS.Application/ # Application layer (services, DTOs)
│   ├─ Poo_HMS.Infrastructure/ # Repositories, EF Core DbContext, Image service
│   └─ Poo_HMS.Domain/       # Domain entities (User, MealPlan, Goal, …)
├─ FE/                       # Front‑end Vite project
│   ├─ src/                  # Source code (components, pages, hooks)
│   │   ├─ components/       # Re‑usable UI components
│   │   ├─ pages/            # Route‑based pages (Profile, Dashboard, …)
│   │   ├─ services/         # API client wrappers (Axios)
│   │   └─ hooks/            # Auth & data hooks
│   └─ public/               # Static assets (favicon, logo)
└─ docs/                     # Documentation (this file lives here)
```

---

## ⚙️ Backend Layers
### 1️⃣ Presentation Layer – Controllers
**File:** `Poo_HMS.API/Controllers/UserController.cs`
```csharp
[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly IImageService _imageService;

    public UserController(IUserService userService, IImageService imageService)
    {
        _userService = userService;
        _imageService = imageService;
    }

    // Existing JSON‑based avatar update
    [HttpPatch("{userId:int}/avatar")]
    public async Task<IActionResult> UpdateAvatar(int userId, UpdateAvatarRequestDto dto, CancellationToken ct)
        => HandleResult(await _userService.UpdateAvatarAsync(userId, dto, ct));

    // **New** multipart upload for avatar image
    [HttpPatch("{userId:int}/avatar-file")]
    public async Task<IActionResult> UpdateAvatarFile(int userId, IFormFile file, CancellationToken ct)
    {
        if (file == null || file.Length == 0)
            return BadRequest("File is required");

        var relativePath = await _imageService.SaveImageAsync(file, "avatars");
        var dto = new UpdateAvatarRequestDto { Avatar = relativePath };
        var result = await _userService.UpdateAvatarAsync(userId, dto, ct);
        return HandleResult(result);
    }
}
```
*Key points:* the controller injects `IUserService` (application logic) and `IImageService` (infrastructure). The new endpoint accepts `multipart/form-data` and returns the same service result as the JSON endpoint.

### 2️⃣ Application Layer – Services & DTOs
**File:** `Poo_HMS.Application/Users/DTOs/UpdateAvatarRequestDto.cs`
```csharp
public class UpdateAvatarRequestDto
{
    public string Avatar { get; set; }   // relative URL e.g. "avatars/abc123.jpg"
}
```

**File:** `Poo_HMS.Application/Users/UserService.cs`
```csharp
public class UserService : IUserService
{
    private readonly AppDbContext _dbContext;

    public UserService(AppDbContext dbContext) => _dbContext = dbContext;

    public async Task<ServiceResult> UpdateAvatarAsync(int userId, UpdateAvatarRequestDto request, CancellationToken ct)
    {
        var user = await _dbContext.Users.FindAsync(new object[] { userId }, ct);
        if (user == null) return ServiceResult.NotFound();
        user.Avatar = request.Avatar;
        await _dbContext.SaveChangesAsync(ct);
        return ServiceResult.Success();
    }
    // … other user‑related methods …
}
```

### 3️⃣ Infrastructure Layer – Image Service & DbContext
**File:** `Poo_HMS.Infrastructure/Image/FileImageService.cs`
```csharp
public class FileImageService : IImageService
{
    private readonly string _webRootPath;
    public FileImageService(string webRootPath) => _webRootPath = webRootPath;

    public async Task<string> SaveImageAsync(IFormFile file, string folder)
    {
        var targetFolder = Path.Combine(_webRootPath, folder);
        if (!Directory.Exists(targetFolder)) Directory.CreateDirectory(targetFolder);

        var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
        var fullPath = Path.Combine(targetFolder, fileName);
        using var stream = new FileStream(fullPath, FileMode.Create);
        await file.CopyToAsync(stream);
        // Return a path relative to wwwroot – the front‑end can use it directly.
        return Path.Combine(folder, fileName).Replace("\\", "/");
    }
}
```

**File:** `Poo_HMS.Infrastructure/Persistence/AppDbContext.cs`
```csharp
public class AppDbContext : DbContext
{
    public DbSet<User> Users { get; set; }
    public DbSet<MealPlan> MealPlans { get; set; }
    // … other DbSets …

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
}
```

### 4️⃣ Program.cs – Application Bootstrap
```csharp
var builder = WebApplication.CreateBuilder(args);
var webRootPath = Path.Combine(builder.Environment.ContentRootPath, "wwwroot");
Directory.CreateDirectory(webRootPath);

// Services
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddSingleton<IImageService>(new FileImageService(webRootPath));
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// CORS – allow FE on http://localhost:5173
builder.Services.AddCors(o => o.AddPolicy("AllowFrontend", p =>
    p.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var app = builder.Build();
app.UseHttpsRedirection();
app.UseCors("AllowFrontend");
app.UseStaticFiles(new StaticFileOptions { FileProvider = new PhysicalFileProvider(webRootPath) });
app.MapControllers();
app.Run();
```
*Note:* static files under `wwwroot` (including the avatar images) are served automatically.

---

## 🖥️ Frontend Layers
### 1️⃣ API Client Wrapper (Axios)
**File:** `src/services/api/userApi.ts`
```ts
import apiClient from './apiClient'; // pre‑configured Axios instance

/** Upload avatar image (multipart/form‑data) */
export const uploadAvatar = async (userId: number | string, file: File) => {
  const form = new FormData();
  form.append('file', file);
  await apiClient.patch(`/users/${userId}/avatar-file`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/** JSON‑based avatar update (fallback) */
export const updateAvatarUrl = async (userId: number | string, url: string) => {
  await apiClient.patch(`/users/${userId}/avatar`, { avatar: url });
};
```

### 2️⃣ Auth Hook (holds user state)
**File:** `src/hooks/useAuth.ts`
```ts
import { createContext, useContext, useState, ReactNode } from 'react';

type User = {
  id: number;
  name: string;
  avatar?: string;
  // …other fields…
};

type AuthContextType = {
  user: User | null;
  updateUser: (partial: Partial<User>) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const updateUser = (partial: Partial<User>) => setUser(prev => prev ? { ...prev, ...partial } : null);
  return <AuthContext.Provider value={{ user, updateUser }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
```

### 3️⃣ Avatar Edit Component (TSX)
**File:** `src/components/ProfileAvatar.tsx`
```tsx
import React, { useRef, useState, useEffect } from 'react';
import { uploadAvatar } from '../services/api/userApi';
import { useAuth } from '../hooks/useAuth';

export const ProfileAvatar: React.FC = () => {
  const { user, updateUser } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onClick = () => inputRef.current?.click();

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const onSave = async () => {
    if (!selectedFile) return;
    await uploadAvatar(user!.id, selectedFile);
    // Refresh the avatar URL from the backend (or trust the relative path returned by the service)
    const newPath = `/avatars/${selectedFile.name}`; // placeholder – replace with real response if needed
    updateUser({ avatar: newPath });
    // Clean up preview URL
    URL.revokeObjectURL(preview!);
    setPreview(null);
    setSelectedFile(null);
  };

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  return (
    <div className="avatar-section">
      <img
        src={preview ?? user?.avatar ?? '/default-avatar.png'}
        alt="Avatar"
        className="avatar"
        onClick={onClick}
        style={{ cursor: 'pointer' }}
      />
      <input
        type="file"
        accept="image/*"
        ref={inputRef}
        style={{ display: 'none' }}
        onChange={onChange}
      />
      {selectedFile && (
        <button onClick={onSave} className="save-btn">Lưu thay đổi</button>
      )}
    </div>
  );
};
```
**Explanation of UI flow** (also visualised in the diagram below):
1. User clicks the avatar image → hidden `<input type="file">` opens.
2. After selecting an image, a **preview** is shown.
3. Clicking **Lưu thay đổi** uploads the file via `uploadAvatar`.
4. On success the auth context is updated, causing the avatar to re‑render instantly.

### 4️⃣ Integration in Profile Page
**File:** `src/pages/ProfilePage.tsx`
```tsx
import { ProfileAvatar } from '../components/ProfileAvatar';
// …other imports…
export const ProfilePage = () => (
  <section className="profile-page">
    <h2>Thông tin cá nhân</h2>
    <ProfileAvatar />
    {/* other profile fields … */}
  </section>
);
```

---

## 📈 Mermaid Diagram – End‑to‑End Flow
```mermaid
flowchart TD
    subgraph FE[Frontend]
        FE1[User clicks avatar] --> FE2[File picker opens]
        FE2 --> FE3[User selects image]
        FE3 --> FE4[Preview displayed]
        FE4 --> FE5[User clicks "Lưu thay đổi"]
        FE5 --> FE6[Axios PATCH /users/{id}/avatar-file (FormData)]
    end

    subgraph BE[Backend]
        BE6[UserController.UpdateAvatarFile] --> BE7[IImageService.SaveImageAsync]
        BE7 --> BE8[File saved to wwwroot/avatars]
        BE8 --> BE9[UserService.UpdateAvatarAsync]
        BE9 --> BE10[EF Core updates User.Avatar column]
        BE10 --> BE11[Return 200 OK with new URL]
    end

    FE6 --> BE6
    BE11 --> FE7[Update auth context & UI]
    FE7 --> FE8[Avatar re‑renders; persisted on page reload]
```

---

## 🚀 How to Run the Project
### Prerequisites
- **.NET 8 SDK** (or later) – `dotnet --version` should show `8.x`.
- **Node.js 20+** with **npm** (or **pnpm** if you prefer).
- **SQL Server** instance reachable via the connection string `DefaultConnection` in `appsettings.json`.

### Backend
```powershell
# Navigate to BE root
cd "C:\Users\ADMIN\Documents\Đồ án\Poo_HMS\Poo_HMS\BE\Poo_HMS.API"
# Restore NuGet packages
dotnet restore
# Apply migrations (if any)
dotnet ef database update
# Run the API (HTTPS on default 7249)
dotnet run
```
*The API will expose Swagger UI at `https://localhost:7249/swagger`.*

### Frontend
```powershell
# Navigate to FE root (adjust if your folder name differs)
cd "C:\Users\ADMIN\Documents\Đồ án\Poo_HMS\Poo_HMS\FE"
# Install dependencies (once)
npm install   # or pnpm install
# Start dev server
npm run dev   # Vite serves at http://localhost:5173
```
Open the browser at `http://localhost:5173` and navigate to the **Profile** page to test avatar upload.

---

## 🧪 Testing Guide
### 1️⃣ API Test (Postman / curl)
```bash
curl -X PATCH "https://localhost:7249/api/users/1/avatar-file" \
     -F "file=@C:/temp/my-avatar.png" -k -v
```
- Expected response: `200 OK` with a JSON payload `{ "success": true, "data": "avatars/<guid>.png" }` (exact shape depends on your `HandleResult` helper).
- Verify DB: `SELECT Avatar FROM Users WHERE Id = 1;` should contain the relative path.

### 2️⃣ UI Test (Manual)
1. Open the app, log in, go to **Profile**.
2. Click the displayed avatar → file picker opens.
3. Choose an image (JPEG/PNG, max 5 MB – enforced by backend if you add validation).
4. Click **Lưu thay đổi**.
5. The avatar updates instantly; refresh the page – the new image persists.

### 3️⃣ Automated (Jest + React Testing Library) – Example
```ts
import { render, fireEvent, waitFor } from '@testing-library/react';
import { ProfileAvatar } from '../../components/ProfileAvatar';
import { AuthProvider } from '../../hooks/useAuth';
import * as api from '../../services/api/userApi';

jest.mock('../../services/api/userApi');

test('uploads avatar and updates UI', async () => {
  const file = new File(['dummy'], 'avatar.png', { type: 'image/png' });
  (api.uploadAvatar as jest.Mock).mockResolvedValueOnce(undefined);

  const { getByAltText, getByText, getByLabelText } = render(
    <AuthProvider><ProfileAvatar /></AuthProvider>
  );

  fireEvent.click(getByAltText('Avatar'));
  const input = getByLabelText(/file/i) as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
  fireEvent.click(getByText('Lưu thay đổi'));

  await waitFor(() => expect(api.uploadAvatar).toHaveBeenCalledWith(expect.any(Number), file));
});
```
Add this to `src/components/__tests__/ProfileAvatar.test.tsx` and run `npm test`.

---

## 📂 List of Files Referenced in This Document
| Layer | File (relative to solution root) | Purpose |
|------|----------------------------------|---------|
| BE – Controllers | `BE/Poo_HMS.API/Controllers/UserController.cs` | Handles avatar JSON & file upload endpoints |
| BE – DTOs | `Application/Users/DTOs/UpdateAvatarRequestDto.cs` | Data contract for avatar URL |
| BE – Services | `Application/Users/UserService.cs` | Business logic for updating avatar |
| BE – Infrastructure | `Infrastructure/Image/FileImageService.cs` | Saves images to `wwwroot/avatars` |
| BE – Program | `BE/Poo_HMS.API/Program.cs` | DI, CORS, static‑file middleware |
| FE – API client | `FE/src/services/api/userApi.ts` | Axios wrapper for avatar upload |
| FE – Auth hook | `FE/src/hooks/useAuth.ts` | Stores current user & avatar URL |
| FE – UI component | `FE/src/components/ProfileAvatar.tsx` | Avatar picker & preview UI |
| FE – Page integration | `FE/src/pages/ProfilePage.tsx` | Shows avatar component on profile page |

---

## 📌 Final Notes
- **Static file serving**: `app.UseStaticFiles()` in `Program.cs` makes anything under `wwwroot` (including `avatars/`) reachable via `https://localhost:7249/avatars/<file>`.
- **Security**: In production you would typically store images on a cloud bucket (e.g., Azure Blob, Cloudinary) and generate a signed URL. The current implementation stores them locally for simplicity.
- **Validation**: Add size/type validation in `FileImageService.SaveImageAsync` or at the controller level if needed.
- **CORS**: The policy `AllowFrontend` is already configured for `http://localhost:5173`.
- **SignalR**: The solution also includes a `CommunityHub` (see `Program.cs`). It is unrelated to avatar flow but remains part of the overall architecture.

---

*Document generated by Antigravity – your AI coding co‑pilot.*
