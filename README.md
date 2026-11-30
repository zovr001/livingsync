# LivingSync — Shared Living Management System

ระบบจัดการการใช้ชีวิตร่วมกัน พัฒนาด้วย React + Vite, Node.js + Express และ PostgreSQL

## 1. Frontend

```powershell
cd frontend
npm install
npm run dev
```

เปิด URL ที่ Vite แสดง (ปกติคือ http://localhost:5173)

## 2. Database

1. สร้าง database ชื่อ `livingsync` ใน pgAdmin
2. เปิด Query Tool ของ database `livingsync`
3. รัน `database/schema.sql`
4. (ทางเลือก) รัน `database/seed.sql` เพื่อเพิ่มข้อมูลตัวอย่าง

## 3. Backend

คัดลอก `backend/.env.example` เป็น `backend/.env` แล้วแก้ DB_PASSWORD ให้ตรงกับรหัสผ่าน PostgreSQL ของเครื่อง

```powershell
cd backend
npm install
npm run dev
```

Health check: http://localhost:5000/api/health

## API

- GET/POST/DELETE `/api/members`
- GET/POST/DELETE `/api/expenses`
- GET/POST/DELETE `/api/chores`
- GET/POST/DELETE `/api/shopping`

## หมายเหตุ

Dashboard รุ่นเริ่มต้นใช้ข้อมูลตัวอย่างใน React state เพื่อให้เริ่มดู UI ได้ทันที ยังไม่ได้เชื่อมข้อมูลบนหน้าจอกับ API อัตโนมัติ ขั้นต่อไปคือเชื่อม CRUD UI เข้ากับ Backend
