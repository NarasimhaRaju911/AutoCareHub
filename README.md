# Vehicle Service Booking System (AutoCare Hub)

A beginner-friendly, full-stack **Vehicle Service Booking System** built with:
- **Frontend:** React.js (Vite), Axios, React Router DOM, HTML5, CSS3
- **Backend:** Python, Django, Django REST Framework
- **Database:** MySQL (via `PyMySQL`)
- **Email Service:** Gmail SMTP (for 6-digit OTP password recovery)

---

## Project Structure

```text
project2/
├── backend/
│   ├── config/          # Django settings, URLs, WSGI/ASGI, PyMySQL setup
│   ├── accounts/        # Auth, role permissions, PasswordResetOTP model & APIs
│   ├── customers/       # CustomerProfile model & /api/profile/ API
│   ├── bookings/        # VehicleBooking model & customer/admin booking APIs
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   └── .env             # Never commit this file to GitHub!
└── frontend/
    ├── src/
    │   ├── components/  # Navbar, Footer, StatusBadge, ProtectedRoute, etc.
    │   ├── pages/       # All 10 responsive pages
    │   ├── services/    # Axios API client & auth session helpers
    │   ├── assets/      # Hero banner image
    │   ├── App.jsx
    │   ├── App.css
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

---

## 1. MySQL Database Setup

Open MySQL Workbench or the MySQL Command Line and run:

```sql
CREATE DATABASE vehicle_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then update `backend/.env`:

```env
USE_SQLITE=False
DB_NAME=vehicle_service_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
```

*(Tip: If you want to test locally before installing MySQL, temporarily set `USE_SQLITE=True` in `backend/.env`.)*

---

## 2. Gmail SMTP Setup (for OTP Password Reset)

1. Turn on **2-Step Verification** in your Google Account.
2. Go to **Google Account → Security → App passwords**.
3. Create an App Password for "Mail" and copy the 16-character password.
4. Add it to `backend/.env`:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your_gmail_address@gmail.com
EMAIL_HOST_PASSWORD=your_16_char_app_password
DEFAULT_FROM_EMAIL=your_gmail_address@gmail.com
```

> **Security:** Never put your Gmail credentials in the React frontend or push `.env` to GitHub.

---

## 3. Run the Backend (Django)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

- Backend runs at: `http://127.0.0.1:8000`
- Django Admin panel: `http://127.0.0.1:8000/admin/`

---

## 4. Run the Frontend (React + Vite)

Open a **new** terminal:

```powershell
cd frontend
npm install
npm run dev
```

- Frontend runs at: `http://localhost:5173`

---

## 5. API Endpoints

| Group | Method | Endpoint | Access |
|-------|--------|----------|--------|
| Auth | POST | `/api/register/` | Public (always creates customer) |
| Auth | POST | `/api/login/` | Public |
| Auth | POST | `/api/logout/` | Authenticated |
| Auth | GET / PATCH | `/api/profile/` | Authenticated |
| Auth | POST | `/api/change-password/` | Authenticated |
| Forgot Password | POST | `/api/forgot-password/` | Public |
| Forgot Password | POST | `/api/verify-otp/` | Public |
| Forgot Password | POST | `/api/resend-otp/` | Public |
| Forgot Password | POST | `/api/reset-password/` | Public (requires verified reset token) |
| Bookings | POST / GET | `/api/bookings/` | Customer (own bookings only) |
| Bookings | GET / PATCH / DELETE | `/api/bookings/<id>/` | Customer (owner only) |
| Admin | GET | `/api/admin/bookings/` | Admin only |
| Admin | PATCH | `/api/admin/bookings/<id>/status/` | Admin only |
| Admin | DELETE | `/api/admin/bookings/<id>/` | Admin only |
