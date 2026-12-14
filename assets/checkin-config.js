// ตั้งค่าหน้าเช็คชื่อ (checkin.html) — ให้ตรงกับ CONFIG ใน Apps Script (attendance.gs)
// day: 0=อาทิตย์ 1=จันทร์ 2=อังคาร 3=พุธ ... 6=เสาร์
// apiUrl: Web app URL ของ Apps Script (ลงท้าย /exec) — หน้าเว็บขอลิงก์ QR ประจำคาบจากที่นี่ ได้เฉพาะในช่วงเวลาเรียน
window.CHECKIN = {
  courseCode: "040213103",
  courseName: "การเขียนโปรแกรมคอมพิวเตอร์สำหรับคณิตศาสตร์",
  courseNameEn: "Computer Programming for Mathematics",
  timeZone: "Asia/Bangkok",
  apiUrl: "",   // ← วาง Web app URL หลัง Deploy
  sections: [
    { sec: 2, day: 3, start: "08:00", end: "12:00", room: "75-504" }
  ],
  termStart: "2026-12-16",   // "YYYY-MM-DD" หรือ "" ถ้าไม่จำกัด
  termEnd: "2027-03-14",
  skipDates: []    // วันพุธที่งดสอน เช่น ["2027-01-20"]
};
