# 040213103 การเขียนโปรแกรมคอมพิวเตอร์สำหรับคณิตศาสตร์ (2/2569)

เว็บรายวิชาสำหรับนักศึกษา: แผนการสอน และสไลด์รายบท (เปิดอ่านบนเว็บ/ดาวน์โหลด PDF)

## โครงสร้าง
```
index.html          หน้าเว็บ (แท็บ แผนการสอน / สไลด์)
assets/data.js      ข้อมูลรายวิชา + รายการสไลด์  ← แก้ไฟล์นี้เมื่อเปลี่ยนเนื้อหา
assets/style.css    รูปแบบ (โทน แดง-ดำ-เทา-ขาว)
assets/app.js       การทำงานของหน้าเว็บ
slides/chXX.pdf     ไฟล์ PDF ของแต่ละบท
slides/chXX/p-NN.jpg  ภาพแต่ละหน้า (ใช้แสดงบนเว็บ) และ thumb.jpg = ภาพปก
docs/docXX.pdf      เอกสารประกอบการสอนแต่ละบท
colab/ExerciseXX.ipynb  แบบฝึกหัด Colab แต่ละบท
docs/docXX/p-NN.jpg ภาพแต่ละหน้าของเอกสาร (กว้าง 1100px)
```

## เพิ่ม/แก้สไลด์บทใหม่
```bash
pdftoppm -jpeg -jpegopt quality=82 -scale-to-x 1440 -scale-to-y -1 บทที่11.pdf slides/ch11/p
pdftoppm -jpeg -scale-to-x 560 -scale-to-y -1 -f 1 -l 1 -singlefile บทที่11.pdf slides/ch11/thumb
cp บทที่11.pdf slides/ch11.pdf
```
แล้วเพิ่มบรรทัดใน `SLIDES` ของ `assets/data.js` (ระบุจำนวนหน้า `pages`)

## เพิ่ม/แก้เอกสารประกอบการสอน
```bash
pdftoppm -jpeg -jpegopt quality=80 -scale-to-x 1100 -scale-to-y -1 เอกสาร_บทที่_11.pdf docs/doc11/p
pdftoppm -jpeg -jpegopt quality=80 -scale-to-x 440 -scale-to-y -1 -f 1 -l 1 -singlefile เอกสาร_บทที่_11.pdf docs/doc11/thumb
cp เอกสาร_บทที่_11.pdf docs/doc11.pdf
```
แล้วเพิ่มบรรทัดใน `DOCS` ของ `assets/data.js`

## แบบฝึกหัด Google Colab
ไฟล์อยู่ที่ `colab/Exercise01.ipynb` … `colab/Exercise10.ipynb`
ปุ่ม "เปิดใน Colab" บนเว็บลิงก์ไปที่ `https://colab.research.google.com/github/januchit/040213103/blob/main/colab/ExerciseXX.ipynb`
แก้ไฟล์ .ipynb แล้ว push ขึ้น GitHub ลิงก์จะเปิดเวอร์ชันใหม่ทันที (เพิ่มบทใหม่ให้เพิ่มใน `EXERCISES` ของ `assets/data.js`)

## Playground (block-based coding)
- `assets/playground-data.js` — โจทย์ บล็อกที่เปิดให้ใช้ และกรณีทดสอบของแต่ละบท (บทที่ยังไม่ทำใส่ `soon: true`)
- `assets/playground.js` — บล็อก Blockly, ตัวแปลงเป็น Python, หน้าจอ, การรันและตรวจคำตอบ
- `assets/py-worker.js` — รัน Python ด้วย Pyodide ใน Web Worker (หยุดอัตโนมัติถ้าเกิน 8 วินาที)
- `assets/vendor/` — Blockly 13.5 และ Pyodide (เก็บไว้ในเว็บเอง ไม่ต้องพึ่ง CDN)
- งานของนักศึกษาบันทึกอัตโนมัติในเบราว์เซอร์ของตัวเอง (localStorage)

## ตัวอย่างโค้ดจากสไลด์ (Colab)
`colab/examples/ExamplesXX.ipynb` รวมโค้ดทุกกล่อง "Code" ในสไลด์บทนั้น เรียงตามหน้า
ปุ่ม "ตัวอย่างโค้ดใน Colab" อยู่บนการ์ดในแท็บสไลด์ และในหน้าอ่านสไลด์ (จำนวนตัวอย่างอยู่ที่ `examples` ใน `SLIDES`)

## เผยแพร่ด้วย GitHub Pages
Settings → Pages → Source: *Deploy from a branch* → Branch `main` / `(root)`

## หน้าแรก (ฉาก 3 มิติ)
โค้ดต้นฉบับอยู่ที่ `src/hero3d.js` (ใช้ Three.js) และรวมเป็นไฟล์เดียวที่ `assets/hero3d.js`
ถ้าแก้ `src/hero3d.js` ให้ build ใหม่ด้วย:
```bash
npm i three esbuild
npx esbuild src/hero3d.js --bundle --minify --format=iife --outfile=assets/hero3d.js
```
