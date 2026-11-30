// ข้อมูล Playground (block-based coding) รายบท — โจทย์จากหน้า "แบบฝึกหัด : ลงมือทำใน Colab" ของสไลด์แต่ละบท
// tools  = หมวดบล็อกที่เปิดให้ใช้ในบทนั้น (ดู TOOLBOX ใน playground.js)
// vars   = ตัวแปรที่สร้างไว้ให้ล่วงหน้า
// tests  = กรณีทดสอบสำหรับปุ่ม "ตรวจคำตอบ" (รายละเอียดชนิดการตรวจอยู่ในฟังก์ชัน judge ของ playground.js)
const T_IO = ["io", "vars", "math", "text"];
window.PLAYGROUND = [
  {
    id: "01", title: "คอมพิวเตอร์ ภาษา Python และ Google Colab", en: "Introduction to Computers, Python and Google Colab",
    tools: T_IO,
    exercises: [
      {
        name: "แนะนำตัว",
        task: "ใช้ <code>print()</code> แสดง <b>ชื่อ</b>, <b>รหัสนักศึกษา</b> และ <b>สาขา</b> ของตนเอง <b>คนละบรรทัด</b>",
        example: "ชื่อ: สมชาย ใจดี\nรหัสนักศึกษา: 6xxxxxxxxxxx\nสาขา: คณิตศาสตร์",
        hint: "ใช้บล็อก print( ) 3 บล็อกต่อกัน แล้วพิมพ์ข้อความของตัวเองในช่องข้อความ",
        stdin: "",
        tests: [{ minLines: 3 }]
      },
      {
        name: "เครื่องคิดเลข",
        task: "ใช้ Python คำนวณ <b>2<sup>10</sup></b>, <code>17 // 5</code> และ <code>17 % 5</code> แล้วแสดงผลลัพธ์ทั้ง 3 ค่าด้วย <code>print()</code>",
        formula: "** = ยกกำลัง &nbsp;·&nbsp; // = หารปัดเศษลง &nbsp;·&nbsp; % = เศษจากการหาร",
        example: "2 ** 10 = 1024\n17 // 5 = 3\n17 % 5 = 2",
        hint: "ในหมวดคำนวณ คลิก ▾ เพื่อเลือก ** (ยกกำลัง) · บล็อก // และ % อยู่ด้านล่าง",
        stdin: "",
        tests: [{ nums: [1024, 3, 2] }]
      },
      {
        name: "สี่เหลี่ยมคางหมู",
        task: "หาพื้นที่ของรูปสี่เหลี่ยมคางหมู เมื่อด้านคู่ขนานยาว <b>6</b> และ <b>10</b> หน่วย และสูง <b>4</b> หน่วย แล้วแสดงผลด้วย <code>print()</code>",
        formula: "A = ½ × (a + b) × h",
        example: "พื้นที่สี่เหลี่ยมคางหมู = 32.0",
        hint: "สร้างตัวแปร a, b, h เก็บค่า แล้วคำนวณ area = 0.5 × (a + b) × h",
        vars: ["a", "b", "h", "area"],
        stdin: "",
        tests: [{ nums: [32] }]
      }
    ]
  },
  {
    id: "02", title: "ตัวแปร ชนิดข้อมูล และการรับ-แสดงผลข้อมูล", en: "Variables, Data Types, Input and Output",
    tools: T_IO,
    exercises: [
      {
        name: "สี่เหลี่ยมผืนผ้า",
        task: "รับ <b>ความกว้าง</b> และ <b>ความยาว</b> ของสี่เหลี่ยมผืนผ้าด้วย <code>input()</code> แล้วแสดง <b>พื้นที่</b> และ <b>เส้นรอบรูป</b>",
        formula: "พื้นที่ = กว้าง × ยาว &nbsp;·&nbsp; เส้นรอบรูป = 2 × (กว้าง + ยาว)",
        example: "ความกว้าง: 4\nความยาว: 7\nพื้นที่ = 28.0\nเส้นรอบรูป = 22.0",
        hint: "input() ให้ค่าเป็นข้อความ ต้องแปลงเป็นตัวเลขด้วยบล็อก float( ) ก่อนนำไปคำนวณ",
        vars: ["width", "length", "area", "perimeter"],
        stdin: "4\n7",
        tests: [
          { input: "4\n7", nums: [28, 22] },
          { input: "2.5\n3", nums: [7.5, 11] },
          { input: "10\n10", nums: [100, 40] }
        ]
      },
      {
        name: "ค่าเฉลี่ย",
        task: "รับ <b>คะแนน 3 วิชา</b> (เป็นทศนิยมได้) แล้วแสดง <b>ค่าเฉลี่ย</b> เป็น <b>ทศนิยม 2 ตำแหน่ง</b>",
        formula: "ค่าเฉลี่ย = (คะแนน1 + คะแนน2 + คะแนน3) ÷ 3",
        example: "คะแนนวิชาที่ 1: 78.5\nคะแนนวิชาที่ 2: 82\nคะแนนวิชาที่ 3: 90.25\nค่าเฉลี่ย = 83.58",
        hint: "ใช้บล็อก \"จัดรูปแบบ … ทศนิยม 2 ตำแหน่ง\" ในหมวดข้อความ ซึ่งจะได้โค้ด f\"{avg:.2f}\"",
        vars: ["score1", "score2", "score3", "avg"],
        stdin: "78.5\n82\n90.25",
        tests: [
          { input: "78.5\n82\n90.25", text: ["83.58"] },
          { input: "50\n60\n70", text: ["60.00"] },
          { input: "99.9\n88.8\n77.7", text: ["88.80"] }
        ]
      },
      {
        name: "แปลงหน่วยเวลา",
        task: "รับ <b>จำนวนวินาที</b> เช่น <code>3725</code> แล้วแสดงเป็น <b>ชั่วโมง นาที วินาที</b> โดยใช้ตัวดำเนินการ <code>//</code> และ <code>%</code>",
        formula: "1 ชั่วโมง = 3600 วินาที &nbsp;·&nbsp; 1 นาที = 60 วินาที",
        example: "จำนวนวินาที: 3725\n1 ชั่วโมง 2 นาที 5 วินาที",
        hint: "แปลงด้วย int( ) แล้วใช้บล็อก // (หารปัดเศษลง) และ % (เศษ) · กด ⊕ ที่บล็อก print( ) เพื่อแสดงหลายค่าในบรรทัดเดียว",
        vars: ["seconds", "h", "m", "s"],
        stdin: "3725",
        tests: [
          { input: "3725", nums: [1, 2, 5] },
          { input: "7384", nums: [2, 3, 4] },
          { input: "59", nums: [0, 0, 59] }
        ]
      }
    ]
  },
  {
    id: "03", title: "ไลบรารี math และ random", en: "Libraries",
    tools: ["io", "vars", "math", "text", "lib"],
    exercises: [
      {
        name: "พื้นที่และปริมาตร",
        task: "รับ <b>รัศมี r</b> แล้วแสดง <b>พื้นที่วงกลม</b> และ <b>ปริมาตรทรงกลม</b> เป็น <b>ทศนิยม 3 ตำแหน่ง</b>",
        formula: "A = πr² &nbsp;·&nbsp; V = (4/3)πr³",
        example: "รัศมี: 1\nพื้นที่วงกลม = 3.142\nปริมาตรทรงกลม = 4.189",
        hint: "วางบล็อก import math ไว้บนสุด แล้วใช้ math.pi · แสดงทศนิยม 3 ตำแหน่งด้วยบล็อก \"จัดรูปแบบ\" (เปลี่ยนเลข 2 เป็น 3)",
        vars: ["r", "area", "volume"],
        stdin: "1",
        tests: [
          { input: "1", text: ["3.142", "4.189"] },
          { input: "2.5", text: ["19.635", "65.450"] },
          { input: "10", text: ["314.159", "4188.790"] }
        ]
      },
      {
        name: "ห.ร.ม. และ ค.ร.น.",
        task: "รับจำนวนเต็ม <b>a</b> และ <b>b</b> แล้วแสดง <b>ห.ร.ม.</b> ด้วย <code>math.gcd</code> และ <b>ค.ร.น.</b>",
        formula: "ค.ร.น. = a × b ÷ ห.ร.ม.",
        example: "a: 12\nb: 18\nห.ร.ม. = 6\nค.ร.น. = 36",
        hint: "ใช้ // แทน ÷ เพื่อให้ ค.ร.น. เป็นจำนวนเต็ม",
        vars: ["a", "b", "g", "l"],
        stdin: "12\n18",
        tests: [
          { input: "12\n18", nums: [6, 36] },
          { input: "7\n5", nums: [1, 35] },
          { input: "20\n30", nums: [10, 60] }
        ]
      },
      {
        name: "สามเหลี่ยมมุมฉาก",
        task: "รับขนาดของ <b>มุม θ (องศา)</b> และความยาว <b>ด้านตรงข้ามมุมฉาก c</b> แล้วหาความยาว <b>ด้านประกอบมุมฉากทั้งสองด้าน</b>",
        formula: "a = c · sin θ &nbsp;·&nbsp; b = c · cos θ",
        example: "มุม θ (องศา): 30\nด้านตรงข้ามมุมฉาก c: 10\na = 5.0\nb = 8.66",
        hint: "math.sin / math.cos รับมุมเป็นเรเดียน ต้องแปลงด้วย math.radians( ) ก่อน (คลิก ▾ ที่บล็อก math เพื่อเลือกฟังก์ชัน)",
        vars: ["theta", "c", "a", "b"],
        stdin: "30\n10",
        tests: [
          { input: "30\n10", nums: [5, 8.66], tol: 0.01 },
          { input: "45\n2", nums: [1.414, 1.414], tol: 0.01 },
          { input: "60\n4", nums: [3.464, 2], tol: 0.01 }
        ]
      },
      {
        name: "สุ่มโจทย์บวกเลข",
        task: "สุ่มเลข <b>2 จำนวน ในช่วง 1–100</b> แล้ว <b>แสดงโจทย์ด้วย print()</b> จากนั้น <b>รับคำตอบจากผู้ใช้</b> และแสดง <b>คำตอบที่ถูกต้อง</b>",
        example: "37 + 85 = ?\nคำตอบของคุณ: 122\nคำตอบที่ถูกต้องคือ 122",
        hint: "import random แล้วใช้ random.randint(1, 100) · ตรวจคำตอบจะรันหลายครั้งเพราะเลขสุ่มเปลี่ยนทุกครั้ง",
        vars: ["x", "y", "answer"],
        stdin: "50",
        tests: [{ input: "50", rule: "sum3", repeat: 5 }]
      }
    ]
  },
  {
    id: "04", title: "โครงสร้างเงื่อนไข if / elif / else", en: "Conditional Structure",
    tools: ["io", "vars", "math2", "text", "logic"],
    exercises: [
      {
        name: "บวก ลบ หรือศูนย์",
        task: "รับจำนวนจริง <b>x</b> แล้วแสดงว่าเป็น <b>จำนวนบวก</b>, <b>จำนวนลบ</b> หรือ <b>ศูนย์</b>",
        example: "x: -3\nจำนวนลบ",
        hint: "ใช้บล็อก if / elif / else (มีให้เลือกในหมวดเงื่อนไข) กับบล็อกเปรียบเทียบ > และ <",
        vars: ["x"],
        stdin: "-3",
        tests: [
          { input: "5", text: ["บวก"], notText: ["ลบ", "ศูนย์"] },
          { input: "-3", text: ["ลบ"], notText: ["บวก", "ศูนย์"] },
          { input: "0", text: ["ศูนย์"], notText: ["บวก", "ลบ"] }
        ]
      },
      {
        name: "หารลงตัว",
        task: "รับ <b>a</b> และ <b>b</b> แล้วแสดงว่า <b>a หารด้วย b ลงตัว</b> หรือ <b>หารไม่ลงตัว</b> — ระวังกรณี <b>b = 0</b> ต้องแสดงข้อความแจ้งเตือนแทนการเกิด Error",
        example: "a: 10\nb: 3\nหารไม่ลงตัว",
        hint: "ตรวจกรณี b == 0 ก่อน แล้วจึงตรวจ a % b == 0",
        vars: ["a", "b"],
        stdin: "10\n3",
        tests: [
          { input: "10\n2", text: ["ลงตัว"], notText: ["ไม่ลงตัว"] },
          { input: "10\n3", text: ["ไม่ลงตัว"] },
          { input: "5\n0", any: true }
        ]
      },
      {
        name: "ฟังก์ชันเป็นช่วง",
        task: "รับค่า <b>x</b> แล้วคำนวณ <b>f(x)</b> ตามนิยาม: <b>x²</b> เมื่อ x &lt; 0 · <b>2x + 1</b> เมื่อ 0 ≤ x ≤ 5 · <b>11</b> เมื่อ x &gt; 5",
        formula: "f(x) = x² (x &lt; 0) &nbsp;·&nbsp; 2x + 1 (0 ≤ x ≤ 5) &nbsp;·&nbsp; 11 (x &gt; 5)",
        example: "x: -3\nf(x) = 9.0",
        vars: ["x", "fx"],
        stdin: "-3",
        tests: [
          { input: "-3", nums: [9] },
          { input: "0", nums: [1] },
          { input: "5", nums: [11] },
          { input: "8", nums: [11] }
        ]
      },
      {
        name: "ชนิดของสามเหลี่ยม",
        task: "รับความยาว <b>3 ด้าน</b> แล้วแสดงว่าเป็นสามเหลี่ยม <b>ด้านเท่า</b>, <b>หน้าจั่ว</b> หรือ <b>ด้านไม่เท่า</b> หรือแสดง <b>สร้างสามเหลี่ยมไม่ได้</b>",
        formula: "สร้างสามเหลี่ยมได้เมื่อ ผลบวกของสองด้านใด ๆ มากกว่าด้านที่เหลือ",
        example: "ด้านที่ 1: 5\nด้านที่ 2: 5\nด้านที่ 3: 8\nหน้าจั่ว",
        hint: "ตรวจว่าสร้างสามเหลี่ยมได้หรือไม่ก่อน แล้วจึงแยกชนิด · ใช้ and / or รวมหลายเงื่อนไข",
        vars: ["a", "b", "c"],
        stdin: "5\n5\n8",
        tests: [
          { input: "3\n3\n3", text: ["ด้านเท่า"], notText: ["หน้าจั่ว", "ไม่"] },
          { input: "5\n5\n8", text: ["หน้าจั่ว"], notText: ["ด้านเท่า", "ไม่"] },
          { input: "3\n4\n5", text: ["ด้านไม่เท่า"], notText: ["หน้าจั่ว", "สร้าง"] },
          { input: "1\n2\n5", text: ["ไม่ได้"], notText: ["หน้าจั่ว", "ด้านเท่า"] }
        ]
      }
    ]
  },
  {
    id: "05", title: "การวนซ้ำด้วย for", en: "Repetition Structure: For Loops",
    tools: ["io", "vars", "math2", "text", "logic", "loop", "lib5"],
    exercises: [
      {
        name: "ผลรวมเลขคี่",
        task: "รับ <b>n</b> แล้วหาผลรวม <b>1 + 3 + 5 + …</b> ของเลขคี่ที่ <b>ไม่เกิน n</b> โดยใช้ <code>range</code> ที่มี <b>step</b>",
        example: "n: 10\nผลรวม = 25",
        hint: "ใช้บล็อก for i in range(1, n + 1, 2) และสะสมผลรวมด้วย total += i",
        vars: ["n", "total", "i"],
        stdin: "10",
        tests: [
          { input: "10", nums: [25] },
          { input: "1", nums: [1] },
          { input: "15", nums: [64] }
        ]
      },
      {
        name: "ตารางยกกำลัง",
        task: "แสดงตาราง <b>k, k², k³</b> สำหรับ <b>k = 1 ถึง 10</b> ให้ <b>ตรงคอลัมน์</b> ด้วย f-string",
        example: " k   k^2   k^3\n 1     1     1\n 2     4     8\n…\n10   100  1000",
        hint: "ใช้บล็อก \"จัดชิดขวา … กว้าง … ช่อง\" ในหมวดข้อความ (ได้โค้ด f\"{k:>6}\")",
        vars: ["k"],
        stdin: "",
        tests: [{ nums: [1, 1, 1, 2, 4, 8, 3, 9, 27, 4, 16, 64, 5, 25, 125, 6, 36, 216, 7, 49, 343, 8, 64, 512, 9, 81, 729, 10, 100, 1000] }]
      },
      {
        name: "ประมาณค่า e",
        task: "คำนวณ <b>1 + 1/1! + 1/2! + … + 1/10!</b> แล้ว <b>เปรียบเทียบกับ math.e</b> (แสดงทั้งสองค่า)",
        formula: "e ≈ Σ 1/k! สำหรับ k = 0 ถึง 10",
        example: "ค่าประมาณ = 2.7182818011463845\nmath.e     = 2.718281828459045",
        hint: "ใช้ math.factorial(k) ในหมวดไลบรารี และสะสมผลรวมในลูป",
        vars: ["k", "total"],
        stdin: "",
        tests: [{ nums: [2.7182818, 2.7182818] }]
      },
      {
        name: "จำนวนสมบูรณ์",
        task: "รับ <b>n</b> แล้วแสดงว่า <b>เป็นจำนวนสมบูรณ์</b> หรือ <b>ไม่เป็นจำนวนสมบูรณ์</b> (ผลรวมตัวหารที่น้อยกว่า n เท่ากับ n เช่น 6 = 1 + 2 + 3)",
        example: "n: 28\nเป็นจำนวนสมบูรณ์",
        hint: "วนหาตัวหารตั้งแต่ 1 ถึง n − 1 ถ้า n % d == 0 ให้บวกเข้าผลรวม",
        vars: ["n", "total", "d"],
        stdin: "28",
        tests: [
          { input: "6", text: ["เป็นจำนวนสมบูรณ์"], notText: ["ไม่"] },
          { input: "28", text: ["เป็นจำนวนสมบูรณ์"], notText: ["ไม่"] },
          { input: "12", text: ["ไม่เป็นจำนวนสมบูรณ์"] }
        ]
      }
    ]
  },
  {
    id: "06", title: "ลิสต์ (Lists)", en: "Lists",
    tools: ["io", "vars", "math2", "text", "logic", "loop", "list"],
    exercises: [
      {
        name: "คะแนนสูงสุด-ต่ำสุด",
        task: "สร้าง <b>ลิสต์คะแนน 6 จำนวน</b> <code>[70, 85, 90, 60, 75, 80]</code> แล้วแสดง <b>คะแนนสูงสุด</b>, <b>ต่ำสุด</b> และ <b>ค่าเฉลี่ย</b>",
        example: "สูงสุด = 90\nต่ำสุด = 60\nค่าเฉลี่ย = 76.67",
        hint: "ใช้ max( ), min( ), sum( ) และ len( ) (คลิก ▾ ที่บล็อกฟังก์ชันเพื่อเลือก)",
        vars: ["scores"],
        stdin: "",
        tests: [{ nums: [90, 60, 76.67], tol: 0.01 }]
      },
      {
        name: "รับแล้วเรียง",
        task: "รับ <b>ตัวเลข 5 จำนวน</b> เก็บในลิสต์ แล้ว <b>เรียงจากมากไปน้อย</b> ด้วย <code>sort(reverse=True)</code> และแสดงผล",
        example: "ตัวเลข: 3\nตัวเลข: 9\nตัวเลข: 1\nตัวเลข: 7\nตัวเลข: 5\n[9.0, 7.0, 5.0, 3.0, 1.0]",
        hint: "เริ่มจากลิสต์ว่าง [ ] แล้ววน 5 รอบ ใช้ .append( ) เพิ่มตัวเลขที่รับเข้ามา",
        vars: ["nums", "i"],
        stdin: "3\n9\n1\n7\n5",
        tests: [
          { input: "3\n9\n1\n7\n5", nums: [9, 7, 5, 3, 1] },
          { input: "10\n-2\n4\n4\n0", nums: [10, 4, 4, 0, -2] }
        ]
      },
      {
        name: "นับคู่-คี่",
        task: "นับจำนวน <b>เลขคู่</b> และ <b>เลขคี่</b> ในลิสต์ <code>[12, 7, 5, 8, 20, 3, 14]</code>",
        example: "เลขคู่ 4 จำนวน\nเลขคี่ 3 จำนวน",
        hint: "ใช้ for x in ลิสต์ แล้วตรวจ x % 2 == 0",
        vars: ["nums", "even", "odd", "x"],
        stdin: "",
        tests: [{ nums: [4, 3] }]
      },
      {
        name: "ลิสต์กำลังสอง",
        task: "สร้างลิสต์ของ <b>k²</b> สำหรับ <b>k = 1..10</b> แล้วหา <b>ผลรวม</b> และ <b>ตรวจคำตอบ</b> กับสูตร n(n+1)(2n+1)/6",
        formula: "Σk² = n(n+1)(2n+1) / 6",
        example: "[1, 4, 9, 16, 25, 36, 49, 64, 81, 100]\nผลรวม = 385\nจากสูตร = 385",
        vars: ["squares", "k", "n"],
        stdin: "",
        tests: [{ nums: [385, 385] }]
      }
    ]
  },
  {
    id: "07", title: "การวนซ้ำด้วย while", en: "While Loops",
    tools: ["io", "vars", "math2", "text", "logic", "loop7", "list"],
    exercises: [
      {
        name: "นับถอยหลัง",
        task: "แสดงตัวเลข <b>10 ลงมาถึง 1</b> โดยใช้ <code>while</code>",
        example: "10\n9\n8\n…\n1",
        hint: "เริ่ม i = 10 ทำซ้ำ while i >= 1 แล้วลดค่าด้วย i -= 1",
        vars: ["i"],
        stdin: "",
        tests: [{ nums: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1] }]
      },
      {
        name: "นับจำนวนหลัก",
        task: "รับ <b>จำนวนเต็มบวก</b> แล้วบอกว่ามี <b>กี่หลัก</b> (เช่น 50321 มี 5 หลัก)",
        example: "จำนวนเต็มบวก: 50321\nมี 5 หลัก",
        hint: "หารด้วย 10 แบบปัดเศษลง (n //= 10) ไปเรื่อย ๆ จนเหลือ 0 พร้อมนับจำนวนรอบ",
        vars: ["n", "count"],
        stdin: "50321",
        tests: [
          { input: "50321", nums: [5] },
          { input: "7", nums: [1] },
          { input: "1000", nums: [4] }
        ]
      },
      {
        name: "จำนวนเฉพาะ",
        task: "ตรวจว่าจำนวนที่รับเข้ามา <b>เป็นจำนวนเฉพาะ</b> หรือ <b>ไม่เป็นจำนวนเฉพาะ</b> โดยใช้ <code>while</code> และ <code>break</code>",
        example: "n: 91\nไม่เป็นจำนวนเฉพาะ",
        hint: "ไล่หาตัวหาร d ตั้งแต่ 2 ขณะที่ d < n ถ้าหารลงตัวให้จำไว้แล้ว break",
        vars: ["n", "d", "prime"],
        stdin: "91",
        tests: [
          { input: "7", text: ["เป็นจำนวนเฉพาะ"], notText: ["ไม่"] },
          { input: "91", text: ["ไม่เป็นจำนวนเฉพาะ"] },
          { input: "2", text: ["เป็นจำนวนเฉพาะ"], notText: ["ไม่"] },
          { input: "97", text: ["เป็นจำนวนเฉพาะ"], notText: ["ไม่"] }
        ]
      },
      {
        name: "รากที่สาม",
        task: "ดัดแปลง <b>วิธีของนิวตัน</b> หา <b>∛S</b> ด้วยสูตรวนซ้ำ ให้วนจนค่าเปลี่ยนน้อยกว่า 10⁻¹⁰ แล้วแสดงผลเทียบกับ <code>S ** (1/3)</code>",
        formula: "x<sub>n+1</sub> = (2x<sub>n</sub> + S / x<sub>n</sub>²) / 3",
        example: "S: 27\nรากที่สาม = 3.0\nS ** (1/3) = 3.0000000000000004",
        hint: "เริ่ม x = S แล้วคำนวณ new_x ซ้ำ ๆ while abs(new_x − x) > 0.0000000001 (abs อยู่ในหมวดคำนวณ)",
        vars: ["S", "x", "new_x"],
        stdin: "27",
        tests: [
          { input: "27", nums: [3] },
          { input: "10", nums: [2.15443469] },
          { input: "2", nums: [1.25992105] }
        ]
      }
    ]
  },
  {
    id: "08", title: "ดิกชันนารีและเซต", en: "Dictionaries and Sets",
    tools: ["io", "vars", "math2", "text", "logic", "loop7", "list", "dict"],
    exercises: [
      {
        name: "สมุดอายุ",
        task: "สร้าง <b>dict</b> เก็บชื่อและอายุของเพื่อน 3 คน <code>{\"Ann\": 19, \"Ben\": 21, \"Cat\": 20}</code> แล้วแสดง <b>ชื่อคนที่อายุมากที่สุด</b> (บรรทัดสุดท้าย)",
        example: "อายุมากที่สุด: Ben",
        hint: "วน for name in ages แล้วเปรียบเทียบ ages[name] กับอายุมากที่สุดที่เจอ",
        vars: ["ages", "name", "oldest"],
        stdin: "",
        tests: [{ lastText: "Ben", lastNot: ["Ann", "Cat"] }]
      },
      {
        name: "นับคำ",
        task: "รับ <b>ประโยค</b> แล้วนับ <b>ความถี่ของแต่ละคำ</b> เก็บใน dict และแสดงผล (ใช้ <code>split()</code> แยกคำ)",
        example: "ประโยค: to be or not to be\n{'to': 2, 'be': 2, 'or': 1, 'not': 1}",
        hint: "counts[w] = counts.get(w, 0) + 1 สำหรับทุกคำ w",
        vars: ["sentence", "counts", "w"],
        stdin: "to be or not to be",
        tests: [
          { input: "to be or not to be", pairs: [["to", 2], ["be", 2], ["or", 1], ["not", 1]] },
          { input: "a b a c a", pairs: [["a", 3], ["b", 1], ["c", 1]] }
        ]
      },
      {
        name: "ค่าไม่ซ้ำ",
        task: "หา <b>จำนวนค่าที่ไม่ซ้ำกัน</b> ในลิสต์ <code>[3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]</code>",
        example: "จำนวนค่าที่ไม่ซ้ำ = 7",
        hint: "แปลงเป็นเซตด้วย set( ) แล้วนับด้วย len( )",
        vars: ["data"],
        stdin: "",
        tests: [{ nums: [7], notText: ["11"] }]
      },
      {
        name: "การดำเนินการเซต",
        task: "กำหนด <b>A = {2, 4, 6, 8, 10}</b> และ <b>B = {3, 6, 9}</b> แล้วแสดง <b>A ∪ B</b>, <b>A ∩ B</b> และ <b>A − B</b>",
        example: "A ∪ B = {2, 3, 4, 6, 8, 9, 10}\nA ∩ B = {6}\nA − B = {2, 4, 8, 10}",
        hint: "ใช้บล็อกเซต { } แล้วบล็อก | (ยูเนียน), & (อินเตอร์เซกชัน), − (ผลต่าง)",
        vars: ["A", "B"],
        stdin: "",
        tests: [{ sets: [[2, 3, 4, 6, 8, 9, 10], [6], [2, 4, 8, 10]] }]
      }
    ]
  },
  {
    id: "09", title: "ฟังก์ชัน", en: "Functions",
    tools: ["io", "vars", "math2", "text", "logic", "loop7", "list", "func", "lib5"],
    exercises: [
      {
        name: "เลขคู่",
        task: "เขียนฟังก์ชัน <code>is_even(n)</code> ที่ <b>คืนค่า True</b> เมื่อ n เป็นเลขคู่ มิฉะนั้น <b>คืนค่า False</b>",
        example: "print(is_even(4))  →  True\nprint(is_even(7))  →  False",
        hint: "ใช้บล็อก def แล้วพิมพ์ชื่อ is_even และพารามิเตอร์ n · ใช้ return กับเงื่อนไข n % 2 == 0",
        vars: ["n"],
        stdin: "",
        tests: [{ append: "print(is_even(4), is_even(7), is_even(0), is_even(-3))", show: "is_even(4), is_even(7), is_even(0), is_even(-3)", text: ["True False True False"] }]
      },
      {
        name: "วงกลม",
        task: "เขียนฟังก์ชัน <code>circle(r)</code> ที่ <b>คืนค่าทั้งเส้นรอบวงและพื้นที่</b> ของวงกลมรัศมี r แล้วแสดงผลเป็น <b>ทศนิยม 2 ตำแหน่ง</b>",
        formula: "C = 2πr &nbsp;·&nbsp; A = πr²",
        example: "เส้นรอบวง = 6.28\nพื้นที่ = 3.14",
        hint: "import math · คืน 2 ค่าด้วย return [ c , a ] (บล็อก , อยู่ในหมวดฟังก์ชัน)",
        vars: ["r", "c", "a"],
        stdin: "",
        tests: [
          { append: "c, a = circle(1)\nprint(round(c, 2), round(a, 2))", show: "circle(1)", nums: [6.28, 3.14], tol: 0.006 },
          { append: "c, a = circle(2.5)\nprint(round(c, 2), round(a, 2))", show: "circle(2.5)", nums: [15.71, 19.63], tol: 0.006 }
        ]
      },
      {
        name: "ค่ามากที่สุด",
        task: "เขียนฟังก์ชัน <code>maximum(a, b, c)</code> คืนค่าที่มากที่สุดของ 3 จำนวน <b>โดยไม่ใช้ max()</b>",
        example: "print(maximum(3, 9, 5))  →  9",
        hint: "ใช้ if / elif / else เปรียบเทียบทีละคู่",
        vars: ["a", "b", "c"],
        stdin: "",
        tests: [{ append: "print(maximum(3, 9, 5), maximum(10, 2, 8), maximum(-1, -5, -3), maximum(4, 4, 1))", show: "maximum(3, 9, 5), maximum(10, 2, 8), maximum(-1, -5, -3), maximum(4, 4, 1)", nums: [9, 10, -1, 4], forbid: ["max("] }]
      },
      {
        name: "xⁿ แบบเรียกซ้ำ",
        task: "เขียนฟังก์ชัน <code>power(x, n)</code> คำนวณ <b>xⁿ แบบเรียกซ้ำ</b> จากนิยาม x⁰ = 1 และ xⁿ = x · xⁿ⁻¹",
        example: "print(power(2, 10))  →  1024",
        hint: "ถ้า n == 0 ให้ return 1 มิฉะนั้น return x × power(x, n − 1) (ใช้บล็อกเรียกใช้ฟังก์ชัน)",
        vars: ["x", "n"],
        stdin: "",
        tests: [{ append: "print(power(2, 10), power(3, 0), power(5, 3))", show: "power(2, 10), power(3, 0), power(5, 3)", nums: [1024, 1, 125], forbid: ["**"], codeRegex: "def power\\([^)]*\\):[\\s\\S]*power\\(", codeMsg: "ฟังก์ชัน power ต้องเรียกใช้ตัวเอง (แบบเรียกซ้ำ)" }]
      }
    ]
  },
  {
    id: "10", title: "การคำนวณเชิงตัวเลขด้วย NumPy", en: "Numerical Computing with NumPy",
    tools: ["io", "vars", "math", "text", "np"],
    exercises: [
      {
        name: "สถิติ 1–10",
        task: "สร้างอาร์เรย์ของจำนวน <b>1 ถึง 10</b> แล้วแสดง <b>ผลรวม</b>, <b>ค่าเฉลี่ย</b> และ <b>กำลังสองของทุกสมาชิก</b>",
        example: "ผลรวม = 55\nค่าเฉลี่ย = 5.5\n[  1   4   9  16  25  36  49  64  81 100]",
        hint: "import numpy as np · np.arange(1, 11) · กำลังสองทั้งอาร์เรย์ใช้ arr ** 2 ได้เลย (การรันครั้งแรกต้องโหลด NumPy สักครู่)",
        vars: ["arr"],
        stdin: "",
        tests: [{ nums: [55, 5.5, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100] }]
      },
      {
        name: "เวกเตอร์",
        task: "สร้างอาร์เรย์ <b>u = [1, 2, 3]</b> และ <b>v = [4, 5, 6]</b> แล้วแสดง <b>ผลบวก</b>, <b>ผลต่าง</b>, <b>ผลคูณทีละสมาชิก</b> และ <b>ผลคูณจุด</b>",
        example: "u + v = [5 7 9]\nu - v = [-3 -3 -3]\nu * v = [ 4 10 18]\nu · v = 32",
        hint: "บวก ลบ คูณ อาร์เรย์ด้วยบล็อกคำนวณได้เลย · ผลคูณจุดใช้ np.dot(u, v)",
        vars: ["u", "v"],
        stdin: "",
        tests: [{ nums: [5, 7, 9, -3, -3, -3, 4, 10, 18, 32] }]
      },
      {
        name: "เมทริกซ์ 3×3",
        task: "สร้างเมทริกซ์ <b>M = [[2, 1, 0], [1, 3, 1], [4, 0, 1]]</b> แล้วแสดง <b>ทรานสโพส</b>, <b>ดีเทอร์มิแนนต์</b> และ <b>ผลรวมแต่ละแถว</b> (<code>sum(axis=1)</code>)",
        example: "[[2 1 4]\n [1 3 0]\n [0 1 1]]\ndet = 9.0\n[3 5 5]",
        hint: "เมทริกซ์ = np.array( ลิสต์ซ้อนลิสต์ ) · ใช้บล็อก .T, np.linalg.det และ .sum(axis=1)",
        vars: ["M"],
        stdin: "",
        tests: [{ nums: [2, 1, 4, 1, 3, 0, 0, 1, 1, 9, 3, 5, 5] }]
      },
      {
        name: "ระบบสมการ",
        task: "แก้ระบบสมการ <b>3x + 2y = 12</b> และ <b>x − y = 1</b> แล้ว <b>ตรวจคำตอบ</b> โดยแทนค่ากลับในสมการ",
        formula: "เขียนในรูป A·X = b แล้วใช้ np.linalg.solve(A, b)",
        example: "x, y = [2.8 1.8]\nตรวจ: 12.0 1.0",
        hint: "A = [[3, 2], [1, −1]] และ b = [12, 1] · ตรวจคำตอบด้วย np.dot(A, X)",
        vars: ["A", "b", "X"],
        stdin: "",
        tests: [{ nums: [2.8, 1.8, 12, 1] }]
      }
    ]
  }
];
