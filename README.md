# Hospital Management System (MERN)

## Setup

### Backend
```bash
cd backend
cp .env.example .env        # fill in MONGO_URI and JWT_SECRET
npm install
node seed.js                # creates default admin
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Default Admin Login
- Email: `admin@hospital.com`
- Password: `Admin@123`

## Roles & Access
| Role         | Capabilities |
|--------------|-------------|
| Admin        | Manage users, departments, view all data, reports |
| Doctor       | View patients, manage medical records, prescriptions, schedule |
| Nurse        | Record vitals, nursing notes, view patients |
| Receptionist | Register patients, manage appointments |
| Patient      | View appointments, medical history, book appointments |
