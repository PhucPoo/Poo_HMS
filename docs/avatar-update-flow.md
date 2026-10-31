# Avatar Update Flow – Full Backend & Frontend Documentation

---

## 📖 Overview
This document describes the **complete end‑to‑end flow** for updating a user's avatar in the **Poo_HMS** application. It covers:
- Backend API design, DTOs, service logic, and image storage.
- Frontend UI interaction, state handling, and API integration.
- Sequence diagram illustrating the data flow.
- List of affected files with before/after snippets.
- Instructions to run, test, and verify the feature.

---

## 🗺️ High‑Level Diagram
```mermaid
flowchart TD
    A[User clicks avatar] --> B{File picker dialog}
    B --> C[User selects image]
    C --> D[Preview shown in UI]
    D --> E[User clicks "Save" / "Lưu thay đổi"]
    E --> F[Frontend sends FormData to BE]
    F --> G[UserController.UpdateAvatarFile]
    G --> H[IImageService.SaveImageAsync]
    H --> I[File saved to wwwroot/avatars]
    I --> J[UserService.UpdateAvatarAsync (DB update)]
    J --> K[Return new avatar URL]
    K --> L[Frontend updates Auth context & UI]
    L --> M[Avatar persists after reload]
``` 

---

## 🔧 Backend Implementation
### 1️⃣ New Endpoint
File: `Poo_HMS.API/Controllers/UserController.cs`
```csharp
[HttpPatch("{userId:int}/avatar-file")]
public async Task<IActionResult> UpdateAvatarFile(
    int userId,
    IFormFile file,
    CancellationToken ct)
{
    if (file == null || file.Length == 0)
        return BadRequest("File is required");

    // Save the image and get relative path (e.g. "avatars/abcd123.jpg")
    var imagePath = await _imageService.SaveImageAsync(file, "avatars");

    var dto = new UpdateAvatarRequestDto { Avatar = imagePath };
    var result = await _userService.UpdateAvatarAsync(userId, dto, ct);
    return HandleResult(result);
}
```

### 2️⃣ DTO (unchanged)
File: `Poo_HMS.Application/Users/DTOs/UpdateAvatarRequestDto.cs`
```csharp
public class UpdateAvatarRequestDto
{
    public string Avatar { get; set; }
}
```

### 3️⃣ Service Method (already exists)
File: `Poo_HMS.Application/Users/UserService.cs`
```csharp
public async Task<ServiceResult> UpdateAvatarAsync(
    int userId,
    UpdateAvatarRequestDto request,
    CancellationToken ct)
{
    var user = await _dbContext.Users.FindAsync(new object[] { userId }, ct);
    if (user == null) return ServiceResult.NotFound();

    user.Avatar = request.Avatar;
    await _dbContext.SaveChangesAsync(ct);
    return ServiceResult.Success();
}
```

### 4️⃣ Image Service
File: `Poo_HMS.Infrastructure/Image/FileImageService.cs`
```csharp
public async Task<string> SaveImageAsync(IFormFile file, string folder)
{
    var uploadsRoot = Path.Combine(_webRootPath, folder);
    if (!Directory.Exists(uploadsRoot)) Directory.CreateDirectory(uploadsRoot);

    var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
    var filePath = Path.Combine(uploadsRoot, fileName);
    using var stream = new FileStream(filePath, FileMode.Create);
    await file.CopyToAsync(stream);
    // Return relative path used by the front‑end
    return Path.Combine(folder, fileName).Replace("\\", "/");
}
```

### 5️⃣ Dependency Injection (already registered)
```csharp
builder.Services.AddSingleton<IImageService>(sp =>
    new FileImageService(sp.GetRequiredService<IWebHostEnvironment>().WebRootPath));
```

---

## 🎨 Frontend Implementation
### 1️⃣ Avatar Edit UI (Component example)
File: `src/components/Header.tsx` (or `ProfileSidebar.tsx`)
```tsx
import React, { useRef, useState, useEffect } from 'react';
import { uploadAvatar } from '../services/api/userApi';
import { useAuth } from '../hooks/useAuth';

export const Header: React.FC = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleAvatarClick = () => fileInputRef.current?.click();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (!selectedFile) return;
    await uploadAvatar(user.id, selectedFile);
    // Refresh user profile (or just update avatar in context)
    const refreshed = await fetch(`/api/users/${user.id}`);
    const data = await refreshed.json();
    updateUser({ avatar: data.avatar });
    // Clean up preview URL
    URL.revokeObjectURL(preview!);
    setPreview(null);
    setSelectedFile(null);
  };

  // Clean up object URL on component unmount
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  return (
    <div className="header">
      <img
        src={preview ?? user.avatar ?? '/default-avatar.png'}
        alt="Avatar"
        className="avatar"
        onClick={handleAvatarClick}
        style={{ cursor: 'pointer' }}
      />
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={onFileChange}
      />
      {selectedFile && (
        <button onClick={handleSave} className="save-btn">Lưu thay đổi</button>
      )}
    </div>
  );
};
```

### 2️⃣ API Helper
File: `src/services/api/userApi.ts`
```ts
import apiClient from './apiClient'; // axios instance with baseURL already set

export const uploadAvatar = async (userId: string | number, file: File) => {
  const form = new FormData();
  form.append('file', file);
  await apiClient.patch(`/users/${userId}/avatar-file`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
```

### 3️⃣ Integration with Existing Save Flow
If the project already has a generic “Save profile” button, merge the avatar upload step before the final `PUT /profile` request, or keep the dedicated button as shown above.

---

## 📂 Affected Files Overview
| File | Before (snippet) | After (snippet) |
|------|-------------------|-----------------|
| `UserController.cs` | No avatar‑file endpoint. | Added `UpdateAvatarFile` method (see above). |
| `FileImageService.cs` | Only `SaveImageAsync` for generic use. | No change – reused. |
| `Header.tsx` (or `ProfileSidebar.tsx`) | `<img src={user.avatar} …>` only. | Added hidden file input, preview logic, and save button. |
| `userApi.ts` | No `uploadAvatar`. | Added `uploadAvatar` function. |

---

## ✅ Verification & Testing
1. **Run the backend**
   ```powershell
   cd Poo_HMS.API
   dotnet run
   ```
2. **Run the frontend**
   ```powershell
   cd ../../frontend   # adjust to actual FE folder
   npm install   # (once)
   npm run dev
   ```
3. **Manual test**
   - Open the profile page.
   - Click the avatar → file picker appears.
   - Choose an image → preview shows.
   - Click **Lưu thay đổi**.
   - Avatar updates instantly; reload the page to confirm persistence.
4. **API test (Postman / curl)**
   ```bash
   curl -X PATCH "https://localhost:7249/api/users/1/avatar-file" \
        -F "file=@C:/path/to/photo.jpg" -k
   ```
   Response `200 OK` and the user’s `Avatar` column contains `avatars/<guid>.jpg`.

---

## 📚 Additional Notes
- Images are stored under `wwwroot/avatars`. Ensure the folder is served statically (`app.UseStaticFiles();`).
- The returned path is a **relative URL**, e.g., `avatars/abcd123.jpg`, which the front‑end can use directly as `src`.
- No external cloud storage is used; everything stays local, matching the project’s original design.
- Remember to commit the new files and run `dotnet ef migrations add AddAvatarFileEndpoint` if you decide to add any DB schema changes (not required for this feature).

---

*Generated by Antigravity – your coding co‑pilot.*