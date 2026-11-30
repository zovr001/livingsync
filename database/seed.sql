-- ตัวอย่างข้อมูลเริ่มต้นสำหรับ LivingSync
INSERT INTO members (name, email, role) VALUES
('Minnie', 'minnie@example.test', 'organizer'),
('Jamie', 'jamie@example.test', 'member'),
('Alex', 'alex@example.test', 'member')
ON CONFLICT (email) DO NOTHING;

INSERT INTO expenses (title, amount, category, paid_by) VALUES
('ค่าไฟฟ้า', 1280, 'บิลรายเดือน', 'Minnie'),
('ของเข้าครัว', 650, 'ของใช้ส่วนกลาง', 'Jamie'),
('ค่าน้ำประปา', 420, 'บิลรายเดือน', 'Minnie');

INSERT INTO chores (title, assigned_to, due_date, is_done) VALUES
('ล้างจานหลังมื้อเย็น', 'Jamie', CURRENT_DATE, FALSE),
('รดน้ำต้นไม้', 'Minnie', CURRENT_DATE, TRUE),
('นำขยะไปทิ้ง', 'Alex', CURRENT_DATE + 1, FALSE);

INSERT INTO shopping_items (title, quantity, is_checked) VALUES
('น้ำดื่ม', 'แพ็กใหญ่', FALSE),
('กระดาษทิชชู', '2 แพ็ก', TRUE),
('น้ำยาล้างจาน', '1 ขวด', FALSE);
