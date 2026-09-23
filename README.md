# 🥗 Healthy Food Recommendation Web Application

**Healthy Food Recommendation** là một ứng dụng web hỗ trợ người dùng lựa chọn các món ăn phù hợp với nhu cầu dinh dưỡng và thói quen ăn uống hằng ngày.

Ứng dụng được xây dựng theo mô hình **Full-stack Web Application**, với **ASP.NET Core 8 (C#)** ở phía Backend và **ReactJS** ở phía Frontend. Backend được thiết kế theo **Clean Architecture** nhằm tách biệt rõ ràng giữa các tầng xử lý, giúp hệ thống dễ bảo trì, mở rộng và kiểm thử.

## 🎯 Mục tiêu của dự án

Dự án hướng tới việc giúp người dùng:

* Tìm kiếm và khám phá các món ăn lành mạnh.
* Xem thông tin dinh dưỡng của từng món ăn.
* Nhận gợi ý món ăn dựa trên nhu cầu và sở thích.
* Theo dõi lượng calories và các chất dinh dưỡng trong khẩu phần ăn.
* Xây dựng thực đơn phù hợp cho từng ngày.
* Quản lý thông tin cá nhân và lịch sử lựa chọn món ăn.

## 🛠️ Công nghệ sử dụng

### Backend

* **C#**
* **ASP.NET Core 8 Web API**
* **Entity Framework Core**
* **SQL Server**
* **JWT Authentication**
* **RESTful API**
* **Clean Architecture**
* **Dependency Injection**

### Frontend

* **ReactJS**
* **JavaScript / TypeScript**
* **React Router**
* **Axios**
* **HTML5 / CSS3**
* **Tailwind CSS** *(nếu sử dụng)*

### Kiến trúc

Backend được tổ chức theo **Clean Architecture**, giúp phân tách các thành phần của hệ thống:

```text
HealthyFood
│
├── Domain
│   ├── Entities
│   ├── Interfaces
│   └── Enums
│
├── Application
│   ├── DTOs
│   ├── Interfaces
│   ├── Services
│   └── UseCases
│
├── Infrastructure
│   ├── Data
│   ├── Repositories
│   └── Services
│
└── API
    ├── Controllers
    ├── Middleware
    └── Program.cs
```

Frontend ReactJS được tổ chức riêng biệt với Backend:

```text
frontend
│
├── src
│   ├── components
│   ├── pages
│   ├── layouts
│   ├── services
│   ├── hooks
│   ├── context
│   ├── routes
│   └── App.jsx
│
└── package.json
```

## ✨ Các chức năng chính

### 👤 Người dùng

* Đăng ký / đăng nhập.
* Quản lý thông tin cá nhân.
* Thiết lập mục tiêu ăn uống.
* Tìm kiếm món ăn.
* Xem thông tin chi tiết món ăn.
* Nhận gợi ý món ăn phù hợp.
* Lưu món ăn yêu thích.
* Theo dõi lịch sử ăn uống.

### 🍱 Quản lý món ăn

Mỗi món ăn có thể bao gồm:

* Tên món ăn.
* Hình ảnh.
* Thành phần nguyên liệu.
* Cách chế biến.
* Calories.
* Protein.
* Carbohydrate.
* Fat.
* Các thông tin dinh dưỡng khác.

### 📊 Gợi ý dinh dưỡng

Hệ thống có thể dựa trên các thông tin như:

* Tuổi.
* Giới tính.
* Chiều cao.
* Cân nặng.
* Mục tiêu dinh dưỡng.
* Mức độ hoạt động.
* Sở thích ăn uống.

Từ đó hệ thống đưa ra các món ăn hoặc thực đơn phù hợp với nhu cầu của người dùng.

## 🔄 Luồng hoạt động

```text
User
  │
  ▼
ReactJS Frontend
  │
  │ HTTP / REST API
  ▼
ASP.NET Core 8 API
  │
  ▼
Application Layer
  │
  ▼
Domain Layer
  │
  ▼
Infrastructure Layer
  │
  ▼
SQL Server
```

Frontend chịu trách nhiệm hiển thị giao diện và tương tác với người dùng, trong khi Backend chịu trách nhiệm xử lý nghiệp vụ, xác thực người dùng, quản lý dữ liệu và cung cấp API.

## 🚀 Mục đích phát triển

Dự án được thực hiện nhằm áp dụng các kiến thức về **C#/.NET, ASP.NET Core Web API, ReactJS, SQL Server, Entity Framework Core và Clean Architecture** vào một sản phẩm thực tế.

Ngoài ra, dự án cũng là cơ hội để thực hành việc xây dựng một hệ thống **Full-stack Web Application**, từ thiết kế cơ sở dữ liệu, xây dựng REST API, xử lý nghiệp vụ ở Backend đến phát triển giao diện và kết nối API ở Frontend.

## 📌 Định hướng phát triển

Trong các phiên bản tiếp theo, hệ thống có thể được mở rộng với:

* Hệ thống gợi ý món ăn thông minh hơn.
* Xây dựng thực đơn tự động theo ngày/tuần.
* Theo dõi tiến trình dinh dưỡng.
* Dashboard thống kê calories và chất dinh dưỡng.
* Tích hợp AI để phân tích và đề xuất thực đơn.
* Hỗ trợ nhiều chế độ ăn uống khác nhau.
* Responsive cho mobile và tablet.

---

**Tech Stack:** `C#` · `ASP.NET Core 8` · `Entity Framework Core` · `SQL Server` · `ReactJS` · `REST API` · `Clean Architecture`
