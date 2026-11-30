// Playground: block-based coding (Blockly) → Python → รันจริงด้วย Pyodide ใน Web Worker
(function () {
  const BASE = "assets/vendor/blockly/";
  const P = () => window.PLAYGROUND || [];
  let libs = null, worker = null, workerReady = null, runSeq = 0;

  /* ---------------- โหลดไลบรารีเมื่อเปิด Playground ครั้งแรก ---------------- */
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("โหลดไม่สำเร็จ: " + src));
      document.head.appendChild(s);
    });
  }
  function loadLibs() {
    if (!libs) {
      libs = loadScript(BASE + "blockly_compressed.js")
        .then(() => loadScript(BASE + "blocks_compressed.js"))
        .then(() => loadScript(BASE + "msg/th.js"))
        .then(() => loadScript(BASE + "python_compressed.js"))
        .then(defineBlocks);
    }
    return libs;
  }

  /* ---------------- Python worker ---------------- */
  function getWorker() {
    if (!worker) {
      worker = new Worker("assets/py-worker.js", { type: "module" });
      workerReady = new Promise((res, rej) => {
        const h = (e) => {
          if (e.data.type === "ready") { worker.removeEventListener("message", h); res(); }
          if (e.data.type === "fatal") { worker.removeEventListener("message", h); rej(new Error(e.data.text)); }
        };
        worker.addEventListener("message", h);
      });
    }
    return workerReady;
  }
  function killWorker() { if (worker) worker.terminate(); worker = null; workerReady = null; }

  // รันโค้ด 1 ครั้ง: onOut(kind, text) สำหรับแสดงผลแบบสด ๆ
  function runPython(code, stdin, onOut, timeoutMs = 8000) {
    return getWorker().then(() => new Promise((resolve) => {
      const id = ++runSeq;
      const timer = setTimeout(() => {
        worker.removeEventListener("message", h);
        killWorker();
        resolve({ ok: false, timeout: true, error: "โปรแกรมทำงานนานเกินไป (อาจวนซ้ำไม่รู้จบ) จึงถูกหยุด", stdout: "" });
      }, timeoutMs);
      const h = (e) => {
        const d = e.data;
        if (d.id !== id) return;
        if (d.type === "out") onOut && onOut(d.kind, d.text);
        if (d.type === "done") { clearTimeout(timer); worker.removeEventListener("message", h); resolve(d); }
      };
      worker.addEventListener("message", h);
      worker.postMessage({ id, code, stdin });
    }));
  }

  /* ---------------- บล็อก ---------------- */
  function defineBlocks() {
    const B = window.Blockly, G = window.python.pythonGenerator, O = window.python.Order;
    // ให้ปล่อยบล็อกแล้วต่อติดง่ายขึ้น
    if (B.config) { B.config.snapRadius = 48; B.config.connectingSnapRadius = 72; }
    // ปรับคำแปลภาษาไทยของ Blockly ให้ตรงความหมาย
    Object.assign(B.Msg, {
      VARIABLES_SET: "กำหนด %1 เป็น %2",
      MATH_CHANGE_TITLE: "เพิ่มค่า %1 ทีละ %2",
      VARIABLES_SET_TOOLTIP: "กำหนดค่าให้ตัวแปร",
      VARIABLES_GET_TOOLTIP: "ใช้ค่าที่เก็บอยู่ในตัวแปร",
      NEW_VARIABLE: "สร้างตัวแปรใหม่…",
      NEW_VARIABLE_TITLE: "ชื่อตัวแปรใหม่ (ภาษาอังกฤษ เช่น width):"
    });

    B.common.defineBlocksWithJsonArray([
      { type: "py_print", message0: "print( %1 )", args0: [{ type: "input_value", name: "VALUE" }],
        previousStatement: null, nextStatement: null, inputsInline: true, style: "io_blocks",
        tooltip: "แสดงผลออกทางหน้าจอ (ใส่หลายค่าได้ด้วยบล็อก ' , ')" },
      { type: "py_input", message0: "input( %1 )", args0: [{ type: "input_value", name: "PROMPT" }],
        output: "String", inputsInline: true, style: "io_blocks", tooltip: "รับข้อมูลจากผู้ใช้ ได้ค่าเป็นข้อความ (str)" },
      { type: "py_convert", message0: "%1 ( %2 )",
        args0: [{ type: "field_dropdown", name: "TYPE", options: [["float", "float"], ["int", "int"], ["str", "str"]] }, { type: "input_value", name: "VALUE" }],
        output: null, inputsInline: true, style: "convert_blocks", tooltip: "แปลงชนิดข้อมูล: float = ทศนิยม, int = จำนวนเต็ม, str = ข้อความ" },
      { type: "py_comma", message0: "%1 , %2", args0: [{ type: "input_value", name: "A" }, { type: "input_value", name: "B" }],
        output: null, inputsInline: true, style: "io_blocks", tooltip: "คั่นหลายค่าใน print( ) ด้วยเครื่องหมายจุลภาค" },
      { type: "py_arith", message0: "⠿ %1 %2 %3",
        args0: [{ type: "input_value", name: "A" }, { type: "field_dropdown", name: "OP", options: [["+", "ADD"], ["−", "MINUS"], ["×", "MULTIPLY"], ["÷", "DIVIDE"], ["** (ยกกำลัง)", "POWER"]] }, { type: "input_value", name: "B" }],
        output: "Number", inputsInline: true, style: "math_blocks", tooltip: "บวก ลบ คูณ หาร ยกกำลัง · จับที่ ⠿ หรือเครื่องหมายเพื่อลากทั้งบล็อก" },
      { type: "py_intdiv", message0: "⠿ %1 %2 %3",
        args0: [{ type: "input_value", name: "A", check: "Number" }, { type: "field_dropdown", name: "OP", options: [["//", "//"], ["%", "%"]] }, { type: "input_value", name: "B", check: "Number" }],
        output: "Number", inputsInline: true, style: "math_blocks", tooltip: "// = หารแล้วปัดเศษลง,  % = เศษจากการหาร · จับที่ ⠿ เพื่อลากทั้งบล็อก" },
      { type: "py_round", message0: "round( %1 , %2 )", args0: [{ type: "input_value", name: "VALUE" }, { type: "field_number", name: "DIGITS", value: 2, min: 0, max: 10, precision: 1 }],
        output: "Number", inputsInline: true, style: "math_blocks", tooltip: "ปัดเศษให้เหลือทศนิยมตามจำนวนตำแหน่ง" },
      { type: "py_format", message0: "จัดรูปแบบ %1 ทศนิยม %2 ตำแหน่ง", args0: [{ type: "input_value", name: "VALUE" }, { type: "field_number", name: "DIGITS", value: 2, min: 0, max: 10, precision: 1 }],
        output: "String", inputsInline: true, style: "text_blocks", tooltip: "จัดรูปแบบตัวเลขด้วย f-string เช่น f\"{x:.2f}\"" }
    ]);

    const v = (b, n, o) => G.valueToCode(b, n, o) || "";
    G.forBlock.py_print = (b) => `print(${v(b, "VALUE", O.NONE)})\n`;
    G.forBlock.py_input = (b) => [`input(${v(b, "PROMPT", O.NONE)})`, O.FUNCTION_CALL];
    G.forBlock.py_convert = (b) => [`${b.getFieldValue("TYPE")}(${v(b, "VALUE", O.NONE)})`, O.FUNCTION_CALL];
    G.forBlock.py_comma = (b) => [`${v(b, "A", O.NONE) || "None"}, ${v(b, "B", O.NONE) || "None"}`, O.NONE];
    const ARITH = { ADD: [" + ", O.ADDITIVE], MINUS: [" - ", O.ADDITIVE], MULTIPLY: [" * ", O.MULTIPLICATIVE], DIVIDE: [" / ", O.MULTIPLICATIVE], POWER: [" ** ", O.EXPONENTIATION] };
    G.forBlock.py_arith = (b) => { const [op, ord] = ARITH[b.getFieldValue("OP")]; return [`${v(b, "A", ord) || "0"}${op}${v(b, "B", ord) || "0"}`, ord]; };
    G.forBlock.py_intdiv = (b) => [`${v(b, "A", O.MULTIPLICATIVE) || "0"} ${b.getFieldValue("OP")} ${v(b, "B", O.MULTIPLICATIVE) || "1"}`, O.MULTIPLICATIVE];
    G.forBlock.py_round = (b) => [`round(${v(b, "VALUE", O.NONE) || "0"}, ${b.getFieldValue("DIGITS")})`, O.FUNCTION_CALL];
    G.forBlock.py_format = (b) => [`f"{${v(b, "VALUE", O.NONE) || "0"}:.${b.getFieldValue("DIGITS")}f}"`, O.ATOMIC];


    // print( ค่า1 , ค่า2 , ... ) — กด ⊕ เพิ่มช่อง / ⊖ ลบช่อง
    const svgBtn = (sign) => "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20'><circle cx='10' cy='10' r='9' fill='white' fill-opacity='0.95'/><path d='M5.5 10h9${sign === "+" ? "M10 5.5v9" : ""}' stroke='%23C1132F' stroke-width='2.4' stroke-linecap='round'/></svg>`).replace(/%2523/g, "%23");
    const resize = (block, n) => {
      const before = JSON.stringify(block.saveExtraState());
      block.itemCount_ = Math.max(1, Math.min(8, n));
      block.updateShape_();
      B.Events.fire(new (B.Events.get(B.Events.BLOCK_CHANGE))(block, "mutation", null, before, JSON.stringify(block.saveExtraState())));
    };
    B.Blocks.py_printn = {
      init() {
        this.itemCount_ = 1;
        this.setStyle("io_blocks");
        this.setPreviousStatement(true); this.setNextStatement(true); this.setInputsInline(true);
        this.setTooltip("แสดงผลออกทางหน้าจอ · กด ⊕ เพื่อเพิ่มค่าที่จะแสดง (คั่นด้วยจุลภาค) · กด ⊖ เพื่อลบ");
        this.updateShape_();
      },
      saveExtraState() { return { itemCount: this.itemCount_ }; },
      loadExtraState(st) { this.itemCount_ = st.itemCount || 1; this.updateShape_(); },
      updateShape_() {
        if (this.getInput("TAIL")) this.removeInput("TAIL");
        let i = 0;
        while (this.getInput("ITEM" + i)) i++;
        for (let k = i - 1; k >= this.itemCount_; k--) this.removeInput("ITEM" + k);
        for (let k = 0; k < this.itemCount_; k++) {
          if (!this.getInput("ITEM" + k)) this.appendValueInput("ITEM" + k).appendField(k === 0 ? "print(" : ",");
        }
        const tail = this.appendDummyInput("TAIL").appendField(")");
        tail.appendField(new B.FieldImage(svgBtn("+"), 20, 20, "เพิ่มช่อง", (f) => resize(f.getSourceBlock(), f.getSourceBlock().itemCount_ + 1)));
        if (this.itemCount_ > 1) tail.appendField(new B.FieldImage(svgBtn("-"), 20, 20, "ลบช่อง", (f) => resize(f.getSourceBlock(), f.getSourceBlock().itemCount_ - 1)));
      }
    };
    G.forBlock.py_printn = (b) => {
      const items = [];
      for (let k = 0; k < b.itemCount_; k++) { const c = G.valueToCode(b, "ITEM" + k, O.NONE); if (c) items.push(c); }
      return `print(${items.join(", ")})\n`;
    };

    // ไม่ต้องประกาศตัวแปร "x = None" ไว้ด้านบนของโค้ด
    const finish = G.finish.bind(G);
    G.finish = function (code) { delete this.definitions_["variables"]; return finish(code); };

    B.Theme.defineTheme("course", {
      base: B.Themes.Classic,
      blockStyles: {
        io_blocks: { colourPrimary: "#C1132F", colourSecondary: "#E07A8B", colourTertiary: "#8E0E23" },
        convert_blocks: { colourPrimary: "#9E0F26", colourSecondary: "#C9566A", colourTertiary: "#6E0A1A" },
        variable_blocks: { colourPrimary: "#2F2F31", colourSecondary: "#6A6A6E", colourTertiary: "#151516" },
        math_blocks: { colourPrimary: "#6E6E73", colourSecondary: "#A3A3A8", colourTertiary: "#4A4A4E" },
        text_blocks: { colourPrimary: "#9A9AA0", colourSecondary: "#C9C9CE", colourTertiary: "#77777C" }
      },
      categoryStyles: {
        io_category: { colour: "#C1132F" }, var_category: { colour: "#2F2F31" },
        math_category: { colour: "#6E6E73" }, text_category: { colour: "#9A9AA0" }
      },
      componentStyles: {
        workspaceBackgroundColour: "#FAFAFA", toolboxBackgroundColour: "#FFFFFF", toolboxForegroundColour: "#1A1A1A",
        flyoutBackgroundColour: "#F1F1F2", flyoutForegroundColour: "#3A3A3A", flyoutOpacity: 1,
        scrollbarColour: "#CFCFCF", insertionMarkerColour: "#C1132F", insertionMarkerOpacity: 0.35, cursorColour: "#C1132F"
      },
      fontStyle: { family: "'IBM Plex Sans Thai', system-ui, sans-serif", weight: "500", size: 11 }
    });
  }

  const sh = (type, fields) => ({ shadow: { type, fields } });
  const TOOLBOX = {
    io: { kind: "category", name: "รับ-แสดงผล", categorystyle: "io_category", contents: [
      { kind: "label", text: "แสดงผล — กด ⊕ เพิ่มช่อง  ⊖ ลบช่อง" },
      { kind: "block", type: "py_printn", extraState: { itemCount: 1 }, inputs: { ITEM0: sh("text", { TEXT: "สวัสดี" }) } },
      { kind: "block", type: "py_printn", extraState: { itemCount: 2 }, inputs: { ITEM0: sh("text", { TEXT: "ผลลัพธ์ =" }) } },
      { kind: "label", text: "รับข้อมูล" },
      { kind: "block", type: "py_input", inputs: { PROMPT: sh("text", { TEXT: "กรอกค่า: " }) } },
      { kind: "label", text: "แปลงชนิดข้อมูล" },
      { kind: "block", type: "py_convert", fields: { TYPE: "float" }, inputs: { VALUE: { block: { type: "py_input", inputs: { PROMPT: sh("text", { TEXT: "กรอกค่า: " }) } } } } },
      { kind: "block", type: "py_convert", fields: { TYPE: "int" } }
    ] },
    vars: { kind: "category", name: "ตัวแปร", categorystyle: "var_category", custom: "VARIABLE" },
    math: { kind: "category", name: "คำนวณ", categorystyle: "math_category", contents: [
      { kind: "label", text: "ตัวเลข" },
      { kind: "block", type: "math_number", fields: { NUM: 0 } },
      { kind: "label", text: "บวก ลบ คูณ หาร ยกกำลัง" },
      { kind: "label", text: "วางลงช่องก่อน แล้วลากตัวแปรมาใส่ · ย้ายทั้งบล็อกให้จับที่ ⠿" },
      { kind: "block", type: "py_arith", fields: { OP: "ADD" } },
      { kind: "block", type: "py_arith", fields: { OP: "MINUS" } },
      { kind: "block", type: "py_arith", fields: { OP: "MULTIPLY" } },
      { kind: "block", type: "py_arith", fields: { OP: "DIVIDE" } },
      { kind: "block", type: "py_arith", fields: { OP: "POWER" } },
      { kind: "label", text: "หารปัดเศษลง ( // ) และเศษจากการหาร ( % )" },
      { kind: "block", type: "py_intdiv", fields: { OP: "//" } },
      { kind: "block", type: "py_intdiv", fields: { OP: "%" } },
      { kind: "label", text: "ปัดเศษทศนิยม" },
      { kind: "block", type: "py_round" }
    ] },
    text: { kind: "category", name: "ข้อความ", categorystyle: "text_category", contents: [
      { kind: "block", type: "text", fields: { TEXT: "ข้อความ" } },
      { kind: "block", type: "py_format" }
    ] }
  };

  /* ---------------- แสดงโค้ดแบบมีสี ---------------- */
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function highlight(code) {
    const re = /(#[^\n]*)|(f?"(?:[^"\\\n]|\\.)*"|f?'(?:[^'\\\n]|\\.)*')|\b(\d+(?:\.\d+)?)\b|\b(print|input|int|float|str|round|range|len|abs|max|min|sum)\b(?=\()|\b(import|from|as|if|elif|else|for|while|in|def|return|and|or|not|True|False|None|break|continue)\b/g;
    let out = "", last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "n" : m[4] ? "f" : "k";
      out += `<span class="${cls}">${esc(m[0])}</span>`;
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }

  function hintFor(err) {
    if (/EOFError/.test(err)) return "ข้อมูลป้อนเข้าไม่พอ — เพิ่มค่าในช่อง \"ข้อมูลป้อนเข้า\" ให้ครบ (บรรทัดละ 1 ค่า)";
    if (/NameError/.test(err)) return "มีการใช้ตัวแปรที่ยังไม่ได้กำหนดค่า — ตรวจว่ามีบล็อก \"กำหนด … เป็น\" ก่อนนำตัวแปรไปใช้";
    if (/TypeError/.test(err) && /str/.test(err)) return "นำข้อความ (str) ไปคำนวณกับตัวเลข — อย่าลืมแปลงค่าที่ได้จาก input( ) ด้วย float( ) หรือ int( )";
    if (/TypeError/.test(err) && /NoneType/.test(err)) return "มีช่องว่างที่ยังไม่ได้ใส่บล็อก (ค่าเป็น None) — ตรวจว่าทุกช่องมีบล็อกครบ";
    if (/ValueError/.test(err)) return "แปลงข้อมูลเป็นตัวเลขไม่ได้ — ตรวจค่าในช่องข้อมูลป้อนเข้า หรือใช้ float( ) แทน int( ) เมื่อเป็นทศนิยม";
    if (/ZeroDivisionError/.test(err)) return "มีการหารด้วยศูนย์";
    if (/SyntaxError/.test(err)) return "โค้ดยังไม่สมบูรณ์ — ตรวจว่ามีช่องที่ยังว่างอยู่หรือไม่";
    return "";
  }

  // คืนค่า { ok, missing: [ค่าที่ยังไม่พบในผลลัพธ์] }
  function evalTest(t, stdout) {
    if (t.text) { const missing = t.text.filter((s) => !stdout.includes(s)); return { ok: !missing.length, missing }; }
    const found = (stdout.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    let i = 0;
    for (const x of found) if (i < t.nums.length && Math.abs(x - t.nums[i]) < 1e-6) i++;
    if (i === t.nums.length) return { ok: true, missing: [] };
    const missing = t.nums.filter((n) => !found.some((x) => Math.abs(x - n) < 1e-6));
    return { ok: false, missing: missing.length ? missing : t.nums.slice(i), order: !missing.length };
  }

  /* ---------------- หน้า "Playground ทั้งหมด" ---------------- */
  function renderList(app, C, seg) {
    const cards = P().map((c) => {
      const n = parseInt(c.id, 10);
      if (c.soon) return `<div class="pgcard soon"><div class="ch">บทที่ ${n}</div><div class="tt">${c.title}</div><div class="foot">เร็ว ๆ นี้</div></div>`;
      return `<a class="pgcard" href="#playground/${c.id}/1"><div class="ch">บทที่ ${n}</div><div class="tt">${c.title}</div>
        <div class="foot"><span>${c.exercises.length} โจทย์</span><span class="go">เริ่มต่อบล็อก →</span></div></a>`;
    }).join("");
    app.innerHTML = `
      <div class="page">
        <section class="hero">
          <div class="eyebrow"><b>Playground</b> · ฝึกเขียนโปรแกรมแบบต่อบล็อก · ${C.code}</div>
          <h1>Playground</h1>
          <p class="en">ลากบล็อกมาต่อกันเป็นโปรแกรม เห็นโค้ด Python ที่ได้ทันที กดรันและตรวจคำตอบได้ในเบราว์เซอร์ ไม่ต้องติดตั้งอะไร</p>
          ${seg()}
        </section>
        <section class="pg-how">
          <div><span class="sn">1</span><b>ต่อบล็อก</b><span>ลากบล็อกจากเมนูด้านซ้ายมาวางเรียงกันตามลำดับการทำงาน</span></div>
          <div><span class="sn">2</span><b>ดูโค้ด Python</b><span>บล็อกทุกชิ้นจะถูกแปลงเป็นโค้ด Python จริงให้เห็นทันที</span></div>
          <div><span class="sn">3</span><b>รันและตรวจคำตอบ</b><span>ใส่ข้อมูลป้อนเข้า กดรัน แล้วกดตรวจคำตอบกับกรณีทดสอบ</span></div>
          <div><span class="sn">4</span><b>ต่อยอดใน Colab</b><span>คัดลอกโค้ดไปใช้ในแบบฝึกหัด Colab ของบทเดียวกัน</span></div>
        </section>
        <div class="pg-grid">${cards}</div>
      </div>`;
  }

  /* ---------------- หน้าต่อบล็อก ---------------- */
  let current = null;
  function unmount() {
    if (!current) return;
    current.ro && current.ro.disconnect();
    current.ws && current.ws.dispose();
    current = null;
  }

  function renderEditor(app, C, chId, exNo, icon) {
    const ch = P().find((c) => c.id === chId && !c.soon);
    if (!ch) { location.hash = "#playground"; return; }
    exNo = Math.min(Math.max(1, exNo || 1), ch.exercises.length);
    const ex = ch.exercises[exNo - 1];
    const key = `pg-${chId}-${exNo}`;
    const tabs = ch.exercises.map((e, i) => `<a class="pg-tab${i + 1 === exNo ? " on" : ""}" href="#playground/${chId}/${i + 1}"><span>ข้อ ${i + 1}</span>${e.name}</a>`).join("");

    app.innerHTML = `
      <div class="page pg">
        <div class="viewer-top">
          <div>
            <a class="back" href="#playground">${icon.left} Playground ทั้งหมด</a>
            <div class="viewer-title"><div class="ch">Playground · บทที่ ${parseInt(chId, 10)}</div><h1>${ch.title}</h1></div>
          </div>
          <div class="btns">
            <a class="btn" href="#slides/${chId}">${icon.slides}สไลด์บทนี้</a>
            <a class="btn" href="#exercises/${chId}">${icon.code}แบบฝึกหัด Colab</a>
          </div>
        </div>
        <nav class="pg-tabs">${tabs}</nav>

        <section class="pg-task">
          <div class="pg-task-main">
            <div class="lbl">โจทย์ข้อ ${exNo} · ${ex.name}</div>
            <p>${ex.task}</p>
            ${ex.formula ? `<div class="formula">${ex.formula}</div>` : ""}
            ${ex.hint ? `<div class="pg-hint"><b>คำแนะนำ</b> ${ex.hint}</div>` : ""}
          </div>
          <div class="pg-example"><div class="lbl">ตัวอย่างการทำงาน</div><pre>${esc(ex.example)}</pre></div>
        </section>

        <div class="pg-main">
          <div class="pg-wswrap">
            <div class="pg-wsbar">
              <span>พื้นที่ต่อบล็อก</span><span class="tip">ลากบล็อกไปใส่ช่องว่างเพื่อซ้อนกัน · จับที่ ⠿ เพื่อลากทั้งบล็อก · คลิก ▾ เพื่อเปลี่ยนตัวเลือก</span>
              <span class="sp"></span>
              <span class="saved" id="pgSaved"></span>
              <button class="btn sm" type="button" id="pgClear" title="ลบบล็อกทั้งหมด">ล้างบล็อก</button>
            </div>
            <div class="pg-ws" id="pgWs"><div class="pg-loading">กำลังโหลดพื้นที่ต่อบล็อก…</div></div>
          </div>
          <div class="pg-side">
            <div class="pg-panel">
              <div class="pg-ph"><b>โค้ด Python</b><button class="mini" type="button" id="pgCopy">คัดลอก</button></div>
              <pre class="pg-code" id="pgCode"></pre>
            </div>
            <div class="pg-panel">
              <div class="pg-ph"><b>ข้อมูลป้อนเข้า</b><span>สำหรับ input( ) · บรรทัดละ 1 ค่า</span></div>
              <textarea id="pgIn" rows="3" spellcheck="false"></textarea>
            </div>
            <div class="pg-actions">
              <button class="btn primary" type="button" id="pgRun">${icon.play}รันโปรแกรม</button>
              <button class="btn" type="button" id="pgCheck">✓ ตรวจคำตอบ</button>
            </div>
            <div class="pg-panel dark">
              <div class="pg-ph"><b>ผลลัพธ์</b><span id="pgStatus"></span></div>
              <pre class="pg-out" id="pgOut"><span class="muted">กด "รันโปรแกรม" เพื่อดูผลลัพธ์</span></pre>
            </div>
          </div>
        </div>
        <section class="pg-result" id="pgRes" hidden></section>
      </div>`;

    const $ = (id) => document.getElementById(id);
    const stdinEl = $("pgIn"), outEl = $("pgOut"), codeEl = $("pgCode"), statusEl = $("pgStatus");
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
    stdinEl.value = (saved && saved.stdin != null) ? saved.stdin : ex.stdin || "";

    getWorker().catch(() => {}); // เริ่มโหลด Python เบื้องหลัง

    const token = {};
    current = token;
    loadLibs().then(() => {
      if (current !== token) return;
      const B = window.Blockly, G = window.python.pythonGenerator;
      const wsEl = $("pgWs");
      wsEl.innerHTML = "";
      const tb = { kind: "categoryToolbox", contents: ch.tools.map((t) => TOOLBOX[t]) };
      const ws = B.inject(wsEl, {
        toolbox: tb, theme: "course", renderer: "zelos", media: BASE + "media/", sounds: false,
        trashcan: true, zoom: { controls: true, wheel: false, startScale: 0.8, maxScale: 2, minScale: 0.4 },
        move: { scrollbars: true, drag: true, wheel: true },
        grid: { spacing: 24, length: 2, colour: "#E4E4E4", snap: true }
      });
      token.ws = ws;
      if (saved && saved.blocks) { try { B.serialization.workspaces.load(saved.blocks, ws); } catch (e) {} }
      const ensureVars = () => {
        const vm = ws.getVariableMap();
        (ex.vars || []).forEach((n) => { if (!vm.getVariable(n)) vm.createVariable(n); });
      };
      ensureVars();

      const update = () => {
        const code = G.workspaceToCode(ws).trim();
        codeEl.innerHTML = code ? highlight(code) : '<span class="muted"># ลากบล็อกจากเมนูด้านซ้ายมาต่อกัน\n# โค้ด Python จะปรากฏที่นี่</span>';
        token.code = code;
      };
      const persist = () => {
        try { localStorage.setItem(key, JSON.stringify({ blocks: B.serialization.workspaces.save(ws), stdin: stdinEl.value })); $("pgSaved").textContent = "บันทึกอัตโนมัติแล้ว"; } catch (e) {}
      };
      ws.addChangeListener((e) => { if (e.isUiEvent) return; update(); persist(); });
      stdinEl.addEventListener("input", persist);
      update();

      token.ro = new ResizeObserver(() => B.svgResize(ws));
      token.ro.observe(wsEl);

      $("pgClear").onclick = () => {
        if (!ws.getAllBlocks(false).length) return;
        ws.clear();
        ensureVars();
      };
    }).catch((e) => { $("pgWs").innerHTML = `<div class="pg-loading">โหลดไม่สำเร็จ: ${esc(String(e.message || e))}</div>`; });

    $("pgCopy").onclick = () => {
      const code = token.code || "";
      if (!code) return;
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(
        () => { $("pgCopy").textContent = "คัดลอกแล้ว ✓"; setTimeout(() => { const b = $("pgCopy"); if (b) b.textContent = "คัดลอก"; }, 1500); },
        () => {}
      );
    };

    const setBusy = (b, msg) => {
      $("pgRun").disabled = b; $("pgCheck").disabled = b;
      statusEl.textContent = msg || "";
    };
    const firstLoadMsg = () => worker ? "กำลังรัน…" : "กำลังโหลด Python (ครั้งแรกอาจใช้เวลาสักครู่)…";

    $("pgRun").onclick = async () => {
      const code = token.code || "";
      $("pgRes").hidden = true;
      if (!code) { outEl.innerHTML = '<span class="muted">ยังไม่มีบล็อกในพื้นที่ต่อบล็อก</span>'; return; }
      outEl.innerHTML = "";
      setBusy(true, firstLoadMsg());
      const add = (cls, text) => { const s = document.createElement("span"); s.className = cls; s.textContent = text; outEl.appendChild(s); outEl.scrollTop = outEl.scrollHeight; };
      try {
        const r = await runPython(code, stdinEl.value, (kind, text) => add(kind === "prompt" ? "pr" : kind === "echo" ? "ec" : kind === "err" ? "er" : "", text));
        if (current !== token) return;
        if (!r.ok) {
          add("er", (outEl.textContent && !outEl.textContent.endsWith("\n") ? "\n" : "") + r.error + "\n");
          const h = hintFor(r.error);
          if (h) add("hi", "💡 " + h + "\n");
          setBusy(false, "เกิดข้อผิดพลาด");
        } else {
          if (!outEl.textContent) add("muted", "(โปรแกรมทำงานเสร็จ แต่ไม่มีผลลัพธ์ที่แสดง)");
          setBusy(false, "ทำงานเสร็จ");
        }
      } catch (e) { add("er", String(e)); setBusy(false, ""); }
    };

    $("pgCheck").onclick = async () => {
      const code = token.code || "";
      const res = $("pgRes");
      if (!code) { res.hidden = false; res.innerHTML = '<div class="pg-res-head bad">ยังไม่มีบล็อกให้ตรวจ</div>'; return; }
      setBusy(true, firstLoadMsg());
      const rows = [];
      let pass = 0;
      for (const [i, t] of ex.tests.entries()) {
        const r = await runPython(code, t.input, null);
        if (current !== token) return;
        const ev = r.ok ? evalTest(t, r.stdout) : { ok: false };
        const ok = ev.ok;
        if (ok) pass++;
        const want = (t.text || t.nums).join(" และ ");
        const shown = esc(r.stdout.trim().replace(/\n/g, " ↵ ") || "(ไม่มีผลลัพธ์)");
        let detail;
        if (ok) detail = "ผลลัพธ์ถูกต้อง";
        else if (!r.ok) {
          const h = hintFor(r.error);
          detail = `เกิดข้อผิดพลาด: <code>${esc(r.error.split("\n").pop())}</code>${h ? `<div class="why">💡 ${esc(h)}</div>` : ""}`;
        } else if (ev.order) detail = `ผลลัพธ์ควรมีค่า <code>${esc(want)}</code> ตามลำดับ — ลำดับการแสดงผลยังไม่ถูกต้อง<br>โปรแกรมแสดง <code>${shown}</code>`;
        else detail = `ผลลัพธ์ควรมีค่า <code>${esc(want)}</code> — <b>ยังไม่พบ ${esc(ev.missing.join(" และ "))}</b><br>โปรแกรมแสดง <code>${shown}</code>`;
        rows.push(`<div class="pg-test ${ok ? "ok" : "bad"}">
          <span class="mk">${ok ? "✓" : "✗"}</span>
          <div><b>กรณีทดสอบที่ ${i + 1}</b> · ข้อมูลป้อนเข้า: <code>${esc(t.input.replace(/\n/g, " ↵ "))}</code>
          <div class="sub">${detail}</div></div>
        </div>`);
      }
      const all = pass === ex.tests.length;
      res.hidden = false;
      res.innerHTML = `<div class="pg-res-head ${all ? "ok" : "bad"}">${all ? "🎉 ผ่านทุกกรณีทดสอบ" : "ยังไม่ผ่านทุกกรณี"} <span>${pass} / ${ex.tests.length}</span></div>${rows.join("")}
        ${all && exNo < ch.exercises.length ? `<a class="btn primary" href="#playground/${chId}/${exNo + 1}">ไปข้อถัดไป →</a>` : ""}`;
      setBusy(false, all ? "ผ่านทุกกรณี" : "");
      res.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
  }

  window.Playground = { renderList, renderEditor, unmount };
})();
