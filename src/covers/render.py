import asyncio, urllib.parse, sys
from playwright.async_api import async_playwright
from PIL import Image
SITE="/home/claude/site"
CH = {
 "00": ("intro",  "แนะนำรายวิชา", "Course Introduction", "แผนการสอน|การวัดผล|Python"),
 "01": ("chip",   "รู้จักคอมพิวเตอร์ Python<br>และ Google Colab", "Computers, Python & Colab", "CPU|Python|Colab"),
 "02": ("vars",   "ตัวแปร ชนิดข้อมูล<br>และ Input/Output", "Variables, Data Types, I/O", "int · float · str|input()|print()"),
 "03": ("dice",   "ไลบรารี math<br>และ random", "Libraries", "import|math|random"),
 "04": ("branch", "เงื่อนไข if / elif / else", "Conditional Structure", "if|elif|else"),
 "05": ("helix",  "การวนซ้ำด้วย for", "For Loops", "for|range()|sum"),
 "06": ("list",   "ลิสต์ (Lists)", "Lists", "[ ]|index|append()"),
 "07": ("loop",   "การวนซ้ำด้วย while", "While Loops", "while|break|continue"),
 "08": ("venn",   "ดิกชันนารีและเซต", "Dictionaries & Sets", "dict|set|key : value"),
 "09": ("gears",  "ฟังก์ชัน", "Functions", "def|return|recursion"),
 "10": ("matrix", "NumPy", "Numerical Computing", "array|vector|matrix"),
}
DOC = {
 "01": ("แนะนำคอมพิวเตอร์<br>ภาษา Python และ Colab", "Introduction to Computers, Python and Colab"),
 "02": ("ตัวแปร การรับ<br>และการแสดงผลข้อมูล", "Variables, Input and Output"),
 "03": ("การใช้ไลบรารี<br>สำเร็จรูป", "Libraries: math and random"),
 "04": ("โครงสร้างการตัดสินใจ", "Conditional Structure"),
 "05": ("โครงสร้างการทำซ้ำ<br>For Loops", "Repetition Structure: For Loops"),
 "06": ("โครงสร้างข้อมูล<br>แบบลิสต์", "Lists"),
 "07": ("โครงสร้างการทำซ้ำ<br>While Loops", "While Loops"),
 "08": ("ดิกชันนารีและเซต", "Dictionaries and Sets"),
 "09": ("ฟังก์ชัน", "Functions"),
 "10": ("การคำนวณเชิงตัวเลข<br>ด้วย NumPy", "Numerical Computing with NumPy"),
}
jobs=[]
for n,(kind,t,en,chips) in CH.items():
    jobs.append((f"{SITE}/slides/ch{n}/cover.jpg", dict(kind=kind,num=n,pill=f"บทที่ {int(n)}",label="สไลด์ประกอบการสอน · 040213103",title=t,en=en,chips=chips)))
for n,(t,en) in DOC.items():
    kind,_,_,chips = CH[n]
    jobs.append((f"{SITE}/docs/doc{n}/cover.jpg", dict(kind=kind,num=n,pill=f"บทที่ {int(n)}",label="เอกสารประกอบการสอน · 040213103",title=t,en=en,chips=chips)))
only = sys.argv[1:] 
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width":1280,"height":720})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        for out, q in jobs:
            if only and not any(o in out for o in only): continue
            await pg.goto("file:///home/claude/covers/cover.html?"+urllib.parse.urlencode(q))
            await pg.wait_for_function("window.READY===true", timeout=60000)
            await pg.screenshot(path="/tmp/cv.png")
            Image.open("/tmp/cv.png").convert("RGB").resize((960,540), Image.LANCZOS).save(out, quality=86, optimize=True, progressive=True)
            print("ok", out, errs[-1:] if errs else "")
        await b.close()
asyncio.run(main())
