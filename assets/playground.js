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
    G.INDENT = "    ";

    // ให้ปล่อยบล็อกแล้วต่อติดง่ายขึ้น
    if (B.config) { B.config.snapRadius = 48; B.config.connectingSnapRadius = 72; }
    // ปรับคำแปลภาษาไทยของ Blockly ให้ตรงความหมาย
    Object.assign(B.Msg, {
      VARIABLES_SET: "กำหนด %1 เป็น %2",
      MATH_CHANGE_TITLE: "เพิ่มค่า %1 ทีละ %2",
      VARIABLES_SET_TOOLTIP: "กำหนดค่าให้ตัวแปร",
      VARIABLES_GET_TOOLTIP: "ใช้ค่าที่เก็บอยู่ในตัวแปร",
      NEW_VARIABLE: "สร้างตัวแปรใหม่…",
      NEW_VARIABLE_TITLE: "ชื่อตัวแปรใหม่ (ภาษาอังกฤษ เช่น width):",
      CONTROLS_IF_MSG_IF: "if",
      CONTROLS_IF_MSG_ELSEIF: "elif",
      CONTROLS_IF_MSG_ELSE: "else",
      CONTROLS_IF_MSG_THEN: "",
      LOGIC_BOOLEAN_TRUE: "True",
      LOGIC_BOOLEAN_FALSE: "False",
      LOGIC_OPERATION_AND: "and",
      LOGIC_OPERATION_OR: "or",
      LOGIC_NEGATE_TITLE: "not %1"
    });

    const grip = "⠿";
    const J = (o) => Object.assign({ inputsInline: true }, o);
    const stmt = (o) => J(Object.assign({ previousStatement: null, nextStatement: null }, o));
    const dd = (name, pairs) => ({ type: "field_dropdown", name, options: pairs.map((p) => (Array.isArray(p) ? p : [p, p])) });
    const vin = (name, check) => (check ? { type: "input_value", name, check } : { type: "input_value", name });
    const body = (name = "DO") => ({ type: "input_statement", name });

    B.common.defineBlocksWithJsonArray([
      /* รับ-แสดงผล */
      stmt({ type: "py_print", message0: "print( %1 )", args0: [vin("VALUE")], style: "io_blocks", tooltip: "แสดงผลออกทางหน้าจอ" }),
      J({ type: "py_input", message0: "input( %1 )", args0: [vin("PROMPT")], output: "String", style: "io_blocks", tooltip: "รับข้อมูลจากผู้ใช้ ได้ค่าเป็นข้อความ (str)" }),
      J({ type: "py_convert", message0: "%1 ( %2 )", args0: [dd("TYPE", ["float", "int", "str"]), vin("VALUE")], output: null, style: "convert_blocks", tooltip: "แปลงชนิดข้อมูล: float = ทศนิยม, int = จำนวนเต็ม, str = ข้อความ" }),
      J({ type: "py_comma", message0: "%1 , %2", args0: [vin("A"), vin("B")], output: null, style: "func_blocks", tooltip: "คั่นค่าด้วยจุลภาค เช่น return a, b" }),
      /* คำนวณ */
      J({ type: "py_arith", message0: grip + " %1 %2 %3", args0: [vin("A"), dd("OP", [["+", "ADD"], ["−", "MINUS"], ["×", "MULTIPLY"], ["÷", "DIVIDE"], ["** (ยกกำลัง)", "POWER"]]), vin("B")], output: "Number", style: "math_blocks", tooltip: "บวก ลบ คูณ หาร ยกกำลัง · จับที่ ⠿ เพื่อลากทั้งบล็อก" }),
      J({ type: "py_intdiv", message0: grip + " %1 %2 %3", args0: [vin("A"), dd("OP", ["//", "%"]), vin("B")], output: "Number", style: "math_blocks", tooltip: "// = หารแล้วปัดเศษลง,  % = เศษจากการหาร" }),
      J({ type: "py_neg", message0: "− %1", args0: [vin("VALUE")], output: "Number", style: "math_blocks", tooltip: "ค่าติดลบ" }),
      J({ type: "py_round", message0: "round( %1 , %2 )", args0: [vin("VALUE"), { type: "field_number", name: "DIGITS", value: 2, min: 0, max: 10, precision: 1 }], output: "Number", style: "math_blocks", tooltip: "ปัดเศษให้เหลือทศนิยมตามจำนวนตำแหน่ง" }),
      J({ type: "py_func1", message0: "%1 ( %2 )", args0: [dd("FN", ["abs", "len", "max", "min", "sum", "sorted", "list", "set"]), vin("VALUE")], output: null, style: "math_blocks", tooltip: "ฟังก์ชันพื้นฐานของ Python" }),
      /* ข้อความ */
      J({ type: "py_format", message0: "จัดรูปแบบ %1 ทศนิยม %2 ตำแหน่ง", args0: [vin("VALUE"), { type: "field_number", name: "DIGITS", value: 2, min: 0, max: 10, precision: 1 }], output: "String", style: "text_blocks", tooltip: "จัดรูปแบบตัวเลขด้วย f-string เช่น f\"{x:.2f}\"" }),
      J({ type: "py_fmt_width", message0: "จัดชิดขวา %1 กว้าง %2 ช่อง", args0: [vin("VALUE"), { type: "field_number", name: "W", value: 6, min: 1, max: 40, precision: 1 }], output: "String", style: "text_blocks", tooltip: "จัดชิดขวาด้วย f-string เช่น f\"{x:>6}\" ใช้ทำตารางให้ตรงคอลัมน์" }),
      J({ type: "py_split", message0: "%1 .split()", args0: [vin("VALUE")], output: null, style: "text_blocks", tooltip: "แยกข้อความเป็นลิสต์ของคำ (ตัดที่ช่องว่าง)" }),
      /* ไลบรารี */
      stmt({ type: "py_import", message0: "import %1", args0: [dd("MOD", ["math", "random"])], style: "lib_blocks", tooltip: "นำเข้าไลบรารี (วางไว้บนสุดของโปรแกรม)" }),
      J({ type: "py_mathconst", message0: "%1", args0: [dd("C", ["math.pi", "math.e"])], output: "Number", style: "lib_blocks", tooltip: "ค่าคงที่ในไลบรารี math" }),
      J({ type: "py_mathfn", message0: "%1 ( %2 )", args0: [dd("FN", ["math.sqrt", "math.sin", "math.cos", "math.tan", "math.radians", "math.degrees", "math.factorial", "math.floor", "math.ceil", "math.log", "math.log10", "math.fabs"]), vin("VALUE")], output: "Number", style: "lib_blocks", tooltip: "ฟังก์ชันในไลบรารี math (sin/cos/tan รับมุมเป็นเรเดียน)" }),
      J({ type: "py_mathfn2", message0: "%1 ( %2 , %3 )", args0: [dd("FN", ["math.gcd", "math.pow", "math.hypot"]), vin("A"), vin("B")], output: "Number", style: "lib_blocks", tooltip: "ฟังก์ชันในไลบรารี math ที่รับ 2 ค่า" }),
      J({ type: "py_randint", message0: "random.randint( %1 , %2 )", args0: [vin("A"), vin("B")], output: "Number", style: "lib_blocks", tooltip: "สุ่มจำนวนเต็มตั้งแต่ a ถึง b (รวม a และ b)" }),
      J({ type: "py_random", message0: "random.random()", output: "Number", style: "lib_blocks", tooltip: "สุ่มทศนิยมระหว่าง 0 ถึง 1" }),
      /* เงื่อนไข */
      J({ type: "py_in", message0: "%1 in %2", args0: [vin("A"), vin("B")], output: "Boolean", style: "logic_blocks", tooltip: "ตรวจว่ามีค่าอยู่ในลิสต์/ดิกชันนารี/เซตหรือไม่" }),
      /* วนซ้ำ */
      stmt({ type: "py_for_range1", message0: "for %1 in range( %2 ) : %3 %4", args0: [{ type: "field_variable", name: "VAR", variable: "i" }, vin("N"), { type: "input_dummy" }, body()], style: "loop_blocks", tooltip: "วนซ้ำ i = 0, 1, …, n−1" }),
      stmt({ type: "py_for_range2", message0: "for %1 in range( %2 , %3 ) : %4 %5", args0: [{ type: "field_variable", name: "VAR", variable: "i" }, vin("A"), vin("B"), { type: "input_dummy" }, body()], style: "loop_blocks", tooltip: "วนซ้ำ i = a, a+1, …, b−1" }),
      stmt({ type: "py_for_range3", message0: "for %1 in range( %2 , %3 , %4 ) : %5 %6", args0: [{ type: "field_variable", name: "VAR", variable: "i" }, vin("A"), vin("B"), vin("C"), { type: "input_dummy" }, body()], style: "loop_blocks", tooltip: "วนซ้ำ i = a, a+step, … (ไม่ถึง b)" }),
      stmt({ type: "py_for_each", message0: "for %1 in %2 : %3 %4", args0: [{ type: "field_variable", name: "VAR", variable: "x" }, vin("SEQ"), { type: "input_dummy" }, body()], style: "loop_blocks", tooltip: "วนซ้ำกับสมาชิกทุกตัวในลิสต์/ข้อความ/ดิกชันนารี" }),
      stmt({ type: "py_while", message0: "while %1 : %2 %3", args0: [vin("COND"), { type: "input_dummy" }, body()], style: "loop_blocks", tooltip: "ทำซ้ำตราบที่เงื่อนไขเป็นจริง" }),
      J({ type: "py_break", message0: "%1", args0: [dd("K", ["break", "continue"])], previousStatement: null, style: "loop_blocks", tooltip: "break = ออกจากลูป, continue = ข้ามไปรอบถัดไป" }),
      /* ตัวแปร */
      stmt({ type: "py_aug", message0: "%1 %2 %3", args0: [{ type: "field_variable", name: "VAR", variable: "x" }, dd("OP", ["+=", "-=", "*=", "/=", "//=", "%="]), vin("VALUE")], style: "variable_blocks", tooltip: "เพิ่ม/ลด/คูณ/หารค่าเดิมของตัวแปร เช่น total += x" }),
      /* ลิสต์ / ดิกชันนารี / เซต */
      J({ type: "py_index", message0: "%1 [ %2 ]", args0: [vin("SEQ"), vin("I")], output: null, style: "list_blocks", tooltip: "เข้าถึงสมาชิกตามตำแหน่ง (เริ่มที่ 0) หรือค่าตาม key" }),
      stmt({ type: "py_setindex", message0: "%1 [ %2 ] = %3", args0: [vin("SEQ"), vin("I"), vin("VALUE")], style: "list_blocks", tooltip: "กำหนดค่าให้สมาชิกตามตำแหน่ง หรือตาม key" }),
      stmt({ type: "py_append", message0: "%1 .append( %2 )", args0: [vin("SEQ"), vin("VALUE")], style: "list_blocks", tooltip: "เพิ่มสมาชิกต่อท้ายลิสต์" }),
      stmt({ type: "py_sort", message0: "%1 .sort( reverse= %2 )", args0: [vin("SEQ"), dd("REV", ["False", "True"])], style: "list_blocks", tooltip: "เรียงลำดับลิสต์ (reverse=True คือมากไปน้อย)" }),
      J({ type: "py_dictget", message0: "%1 .get( %2 , %3 )", args0: [vin("D"), vin("K"), vin("DEF")], output: null, style: "dict_blocks", tooltip: "ค่าของ key ถ้าไม่มี key ให้ใช้ค่าปริยาย" }),
      J({ type: "py_dictview", message0: "%1 . %2 ()", args0: [vin("D"), dd("M", ["keys", "values", "items"])], output: null, style: "dict_blocks", tooltip: "keys = key ทั้งหมด, values = ค่าทั้งหมด, items = คู่ (key, value)" }),
      J({ type: "py_setop", message0: grip + " %1 %2 %3", args0: [vin("A"), dd("OP", [["| (ยูเนียน)", "|"], ["& (อินเตอร์เซกชัน)", "&"], ["− (ผลต่าง)", "-"]]), vin("B")], output: null, style: "dict_blocks", tooltip: "การดำเนินการของเซต" }),
      /* ฟังก์ชัน */
      stmt({ type: "py_def", message0: "def %1 ( %2 ) : %3 %4", args0: [{ type: "field_input", name: "NAME", text: "my_func" }, { type: "field_input", name: "PARAMS", text: "x" }, { type: "input_dummy" }, body()], style: "func_blocks", tooltip: "นิยามฟังก์ชัน: พิมพ์ชื่อฟังก์ชันและพารามิเตอร์ (คั่นด้วย , ) — ตัวแปรที่ใช้ในฟังก์ชันต้องสร้างในหมวดตัวแปรด้วยชื่อเดียวกัน" }),
      J({ type: "py_return", message0: "return %1", args0: [vin("VALUE")], previousStatement: null, style: "func_blocks", tooltip: "ส่งค่ากลับจากฟังก์ชัน" }),
      /* NumPy */
      stmt({ type: "py_import_np", message0: "import numpy as np", style: "np_blocks", tooltip: "นำเข้าไลบรารี NumPy (วางไว้บนสุด)" }),
      J({ type: "py_np1", message0: "%1 ( %2 )", args0: [dd("FN", ["np.array", "np.arange", "np.sum", "np.mean", "np.max", "np.min", "np.sqrt", "np.transpose", "np.linalg.det", "np.linalg.inv"]), vin("VALUE")], output: null, style: "np_blocks", tooltip: "ฟังก์ชันของ NumPy ที่รับ 1 ค่า" }),
      J({ type: "py_np2", message0: "%1 ( %2 , %3 )", args0: [dd("FN", ["np.arange", "np.dot", "np.linalg.solve"]), vin("A"), vin("B")], output: null, style: "np_blocks", tooltip: "np.arange(a, b) · np.dot(u, v) = ผลคูณจุด · np.linalg.solve(A, b) = แก้ระบบสมการ" }),
      J({ type: "py_attr", message0: "%1 . %2", args0: [vin("VALUE"), dd("A", [["T (ทรานสโพส)", "T"], ["shape (ขนาด)", "shape"]])], output: null, style: "np_blocks", tooltip: ".T = ทรานสโพส · .shape = ขนาดของอาร์เรย์" }),
      J({ type: "py_sumaxis", message0: "%1 .sum( axis= %2 )", args0: [vin("VALUE"), { type: "field_number", name: "AX", value: 1, min: 0, max: 3, precision: 1 }], output: null, style: "np_blocks", tooltip: "axis=1 รวมทีละแถว · axis=0 รวมทีละคอลัมน์" })
    ]);

    /* ---- บล็อกที่เพิ่ม/ลดช่องได้ด้วยปุ่ม ⊕ ⊖ ---- */
    const svgBtn = (sign) => "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20'><circle cx='10' cy='10' r='9' fill='white' fill-opacity='0.95'/><path d='M5.5 10h9${sign === "+" ? "M10 5.5v9" : ""}' stroke='%23C1132F' stroke-width='2.4' stroke-linecap='round'/></svg>`).replace(/%2523/g, "%23");
    const resize = (block, n) => {
      const before = JSON.stringify(block.saveExtraState());
      block.itemCount_ = Math.max(block.vMin, Math.min(10, n));
      block.updateShape_();
      B.Events.fire(new (B.Events.get(B.Events.BLOCK_CHANGE))(block, "mutation", null, before, JSON.stringify(block.saveExtraState())));
    };
    function vararg(type, cfg) {
      B.Blocks[type] = {
        init() {
          this.vMin = cfg.min; this.itemCount_ = cfg.start;
          this.setStyle(cfg.style); this.setInputsInline(true); this.setTooltip(cfg.tooltip);
          if (cfg.statement) { this.setPreviousStatement(true); this.setNextStatement(true); } else this.setOutput(true, null);
          const head = this.appendDummyInput("HEAD");
          if (cfg.name) head.appendField(new B.FieldTextInput(cfg.name), "NAME");
          head.appendField(cfg.open);
          this.updateShape_();
        },
        saveExtraState() { return { itemCount: this.itemCount_ }; },
        loadExtraState(st) { this.itemCount_ = st.itemCount == null ? cfg.start : st.itemCount; this.updateShape_(); },
        updateShape_() {
          if (this.getInput("TAIL")) this.removeInput("TAIL");
          const drop = (n) => { const inp = this.getInput(n); if (!inp) return false; const c = inp.connection && inp.connection.targetBlock(); if (c) c.unplug(); this.removeInput(n); return true; };
          for (let k = this.itemCount_; drop("ITEM" + k) | drop("VAL" + k); k++);
          for (let k = 0; k < this.itemCount_; k++) {
            if (!this.getInput("ITEM" + k)) {
              const inp = this.appendValueInput("ITEM" + k);
              if (k > 0) inp.appendField(",");
              if (cfg.pairs) this.appendValueInput("VAL" + k).appendField(":");
            }
          }
          const tail = this.appendDummyInput("TAIL").appendField(cfg.close);
          if (this.itemCount_ < 10) tail.appendField(new B.FieldImage(svgBtn("+"), 20, 20, "เพิ่มช่อง", (f) => resize(f.getSourceBlock(), f.getSourceBlock().itemCount_ + 1)));
          if (this.itemCount_ > cfg.min) tail.appendField(new B.FieldImage(svgBtn("-"), 20, 20, "ลบช่อง", (f) => resize(f.getSourceBlock(), f.getSourceBlock().itemCount_ - 1)));
        }
      };
      G.forBlock[type] = (b) => {
        const items = [];
        for (let k = 0; k < b.itemCount_; k++) {
          const a = G.valueToCode(b, "ITEM" + k, O.NONE);
          if (cfg.pairs) { const v = G.valueToCode(b, "VAL" + k, O.NONE); if (a || v) items.push(`${a || "None"}: ${v || "None"}`); }
          else if (a) items.push(a);
        }
        return cfg.gen(items.join(", "), b, items.length);
      };
    }
    vararg("py_printn", { statement: true, open: "print(", close: ")", min: 1, start: 1, style: "io_blocks", tooltip: "แสดงผลออกทางหน้าจอ · กด ⊕ เพื่อเพิ่มค่าที่จะแสดง · ⊖ เพื่อลบ", gen: (s) => `print(${s})\n` });
    vararg("py_list", { open: "[", close: "]", min: 0, start: 3, style: "list_blocks", tooltip: "สร้างลิสต์ · กด ⊕ ⊖ เพื่อเพิ่ม/ลดจำนวนสมาชิก", gen: (s) => [`[${s}]`, O.ATOMIC] });
    vararg("py_setlit", { open: "{", close: "}", min: 1, start: 3, style: "dict_blocks", tooltip: "สร้างเซต (สมาชิกไม่ซ้ำกัน)", gen: (s, b, n) => [n ? `{${s}}` : "set()", O.ATOMIC] });
    vararg("py_dict", { open: "{", close: "}", min: 0, start: 2, pairs: true, style: "dict_blocks", tooltip: "สร้างดิกชันนารี key : value · กด ⊕ ⊖ เพื่อเพิ่ม/ลดคู่", gen: (s) => [`{${s}}`, O.ATOMIC] });
    vararg("py_call", { open: "(", close: ")", min: 0, start: 1, name: "my_func", style: "func_blocks", tooltip: "เรียกใช้ฟังก์ชัน: พิมพ์ชื่อฟังก์ชัน แล้วใส่อาร์กิวเมนต์", gen: (s, b) => [`${(b.getFieldValue("NAME") || "f").trim()}(${s})`, O.FUNCTION_CALL] });

    /* ---- ตัวแปลงเป็น Python ---- */
    const v = (b, n, o) => G.valueToCode(b, n, o) || "";
    const stmtBody = (b, n = "DO") => G.statementToCode(b, n) || G.INDENT + "pass\n";
    const varName = (b) => G.getVariableName(b.getFieldValue("VAR"));
    const F = G.forBlock;
    F.py_print = (b) => `print(${v(b, "VALUE", O.NONE)})\n`;
    F.py_input = (b) => [`input(${v(b, "PROMPT", O.NONE)})`, O.FUNCTION_CALL];
    F.py_convert = (b) => [`${b.getFieldValue("TYPE")}(${v(b, "VALUE", O.NONE)})`, O.FUNCTION_CALL];
    F.py_comma = (b) => [`${v(b, "A", O.NONE) || "None"}, ${v(b, "B", O.NONE) || "None"}`, O.NONE];
    const ARITH = { ADD: [" + ", O.ADDITIVE], MINUS: [" - ", O.ADDITIVE], MULTIPLY: [" * ", O.MULTIPLICATIVE], DIVIDE: [" / ", O.MULTIPLICATIVE], POWER: [" ** ", O.EXPONENTIATION] };
    F.py_arith = (b) => { const [op, ord] = ARITH[b.getFieldValue("OP")]; return [`${v(b, "A", ord) || "0"}${op}${v(b, "B", ord) || "0"}`, ord]; };
    F.py_intdiv = (b) => [`${v(b, "A", O.MULTIPLICATIVE) || "0"} ${b.getFieldValue("OP")} ${v(b, "B", O.MULTIPLICATIVE) || "1"}`, O.MULTIPLICATIVE];
    F.py_neg = (b) => [`-${v(b, "VALUE", O.UNARY_SIGN) || "0"}`, O.UNARY_SIGN];
    F.py_round = (b) => [`round(${v(b, "VALUE", O.NONE) || "0"}, ${b.getFieldValue("DIGITS")})`, O.FUNCTION_CALL];
    F.py_func1 = (b) => [`${b.getFieldValue("FN")}(${v(b, "VALUE", O.NONE)})`, O.FUNCTION_CALL];
    F.py_format = (b) => [`f"{${v(b, "VALUE", O.NONE) || "0"}:.${b.getFieldValue("DIGITS")}f}"`, O.ATOMIC];
    F.py_fmt_width = (b) => [`f"{${v(b, "VALUE", O.NONE) || "''"}:>${b.getFieldValue("W")}}"`, O.ATOMIC];
    F.py_split = (b) => [`${v(b, "VALUE", O.MEMBER) || "''"}.split()`, O.FUNCTION_CALL];
    F.py_import = (b) => `import ${b.getFieldValue("MOD")}\n`;
    F.py_mathconst = (b) => [b.getFieldValue("C"), O.MEMBER];
    F.py_mathfn = (b) => [`${b.getFieldValue("FN")}(${v(b, "VALUE", O.NONE)})`, O.FUNCTION_CALL];
    F.py_mathfn2 = (b) => [`${b.getFieldValue("FN")}(${v(b, "A", O.NONE) || "0"}, ${v(b, "B", O.NONE) || "0"})`, O.FUNCTION_CALL];
    F.py_randint = (b) => [`random.randint(${v(b, "A", O.NONE) || "1"}, ${v(b, "B", O.NONE) || "10"})`, O.FUNCTION_CALL];
    F.py_random = () => ["random.random()", O.FUNCTION_CALL];
    F.py_in = (b) => [`${v(b, "A", O.RELATIONAL) || "None"} in ${v(b, "B", O.RELATIONAL) || "[]"}`, O.RELATIONAL];
    F.py_for_range1 = (b) => `for ${varName(b)} in range(${v(b, "N", O.NONE) || "0"}):\n${stmtBody(b)}`;
    F.py_for_range2 = (b) => `for ${varName(b)} in range(${v(b, "A", O.NONE) || "0"}, ${v(b, "B", O.NONE) || "0"}):\n${stmtBody(b)}`;
    F.py_for_range3 = (b) => `for ${varName(b)} in range(${v(b, "A", O.NONE) || "0"}, ${v(b, "B", O.NONE) || "0"}, ${v(b, "C", O.NONE) || "1"}):\n${stmtBody(b)}`;
    F.py_for_each = (b) => `for ${varName(b)} in ${v(b, "SEQ", O.NONE) || "[]"}:\n${stmtBody(b)}`;
    F.py_while = (b) => `while ${v(b, "COND", O.NONE) || "False"}:\n${stmtBody(b)}`;
    F.py_break = (b) => `${b.getFieldValue("K")}\n`;
    F.py_aug = (b) => `${varName(b)} ${b.getFieldValue("OP")} ${v(b, "VALUE", O.NONE) || "0"}\n`;
    F.py_index = (b) => [`${v(b, "SEQ", O.MEMBER) || "[]"}[${v(b, "I", O.NONE) || "0"}]`, O.MEMBER];
    F.py_setindex = (b) => `${v(b, "SEQ", O.MEMBER) || "[]"}[${v(b, "I", O.NONE) || "0"}] = ${v(b, "VALUE", O.NONE) || "None"}\n`;
    F.py_append = (b) => `${v(b, "SEQ", O.MEMBER) || "[]"}.append(${v(b, "VALUE", O.NONE)})\n`;
    F.py_sort = (b) => `${v(b, "SEQ", O.MEMBER) || "[]"}.sort(${b.getFieldValue("REV") === "True" ? "reverse=True" : ""})\n`;
    F.py_dictget = (b) => [`${v(b, "D", O.MEMBER) || "{}"}.get(${v(b, "K", O.NONE) || "None"}, ${v(b, "DEF", O.NONE) || "None"})`, O.FUNCTION_CALL];
    F.py_dictview = (b) => [`${v(b, "D", O.MEMBER) || "{}"}.${b.getFieldValue("M")}()`, O.FUNCTION_CALL];
    const SETORD = { "|": O.BITWISE_OR, "&": O.BITWISE_AND, "-": O.ADDITIVE };
    F.py_setop = (b) => { const op = b.getFieldValue("OP"), o = SETORD[op]; return [`${v(b, "A", o) || "set()"} ${op} ${v(b, "B", o) || "set()"}`, o]; };
    F.py_def = (b) => `def ${(b.getFieldValue("NAME") || "f").trim()}(${(b.getFieldValue("PARAMS") || "").trim()}):\n${stmtBody(b)}`;
    F.py_return = (b) => `return ${v(b, "VALUE", O.NONE)}\n`.replace("return \n", "return\n");
    F.py_import_np = () => "import numpy as np\n";
    F.py_np1 = (b) => [`${b.getFieldValue("FN")}(${v(b, "VALUE", O.NONE)})`, O.FUNCTION_CALL];
    F.py_np2 = (b) => [`${b.getFieldValue("FN")}(${v(b, "A", O.NONE) || "0"}, ${v(b, "B", O.NONE) || "0"})`, O.FUNCTION_CALL];
    F.py_attr = (b) => [`${v(b, "VALUE", O.MEMBER) || "x"}.${b.getFieldValue("A")}`, O.MEMBER];
    F.py_sumaxis = (b) => [`${v(b, "VALUE", O.MEMBER) || "x"}.sum(axis=${b.getFieldValue("AX")})`, O.FUNCTION_CALL];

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
        text_blocks: { colourPrimary: "#9A9AA0", colourSecondary: "#C9C9CE", colourTertiary: "#77777C" },
        lib_blocks: { colourPrimary: "#B04A5C", colourSecondary: "#D48A97", colourTertiary: "#7E2F3D" },
        logic_blocks: { colourPrimary: "#7A1424", colourSecondary: "#B0566A", colourTertiary: "#520C18" },
        loop_blocks: { colourPrimary: "#1B1B1D", colourSecondary: "#5A5A5E", colourTertiary: "#000000" },
        list_blocks: { colourPrimary: "#55555A", colourSecondary: "#8E8E93", colourTertiary: "#38383C" },
        dict_blocks: { colourPrimary: "#5A4347", colourSecondary: "#93787C", colourTertiary: "#3B2A2D" },
        func_blocks: { colourPrimary: "#5E1A26", colourSecondary: "#9A5562", colourTertiary: "#3E0F18" },
        np_blocks: { colourPrimary: "#3E454B", colourSecondary: "#7A848C", colourTertiary: "#272C30" }
      },
      categoryStyles: {
        io_category: { colour: "#C1132F" }, var_category: { colour: "#2F2F31" }, math_category: { colour: "#6E6E73" },
        text_category: { colour: "#9A9AA0" }, lib_category: { colour: "#B04A5C" }, logic_category: { colour: "#7A1424" },
        loop_category: { colour: "#1B1B1D" }, list_category: { colour: "#55555A" }, dict_category: { colour: "#5A4347" },
        func_category: { colour: "#5E1A26" }, np_category: { colour: "#3E454B" }
      },
      componentStyles: {
        workspaceBackgroundColour: "#FAFAFA", toolboxBackgroundColour: "#FFFFFF", toolboxForegroundColour: "#1A1A1A",
        flyoutBackgroundColour: "#F1F1F2", flyoutForegroundColour: "#3A3A3A", flyoutOpacity: 1,
        scrollbarColour: "#CFCFCF", insertionMarkerColour: "#C1132F", insertionMarkerOpacity: 0.35, cursorColour: "#C1132F"
      },
      fontStyle: { family: "'IBM Plex Sans Thai', system-ui, sans-serif", weight: "500", size: 11 }
    });
  }

  /* ---------------- เมนูบล็อก (แยกตามบท) ---------------- */
  const sh = (type, fields) => ({ shadow: { type, fields } });
  const num = (n) => sh("math_number", { NUM: n });
  const L = (text) => ({ kind: "label", text });
  const K = (type, extra) => Object.assign({ kind: "block", type }, extra || {});
  const TOOLBOX = {
    io: { kind: "category", name: "รับ-แสดงผล", categorystyle: "io_category", contents: [
      L("แสดงผล — กด ⊕ เพิ่มช่อง  ⊖ ลบช่อง"),
      K("py_printn", { extraState: { itemCount: 1 }, inputs: { ITEM0: sh("text", { TEXT: "สวัสดี" }) } }),
      K("py_printn", { extraState: { itemCount: 2 }, inputs: { ITEM0: sh("text", { TEXT: "ผลลัพธ์ =" }) } }),
      L("รับข้อมูล"),
      K("py_input", { inputs: { PROMPT: sh("text", { TEXT: "กรอกค่า: " }) } }),
      L("แปลงชนิดข้อมูล"),
      K("py_convert", { fields: { TYPE: "float" }, inputs: { VALUE: { block: { type: "py_input", inputs: { PROMPT: sh("text", { TEXT: "กรอกค่า: " }) } } } } }),
      K("py_convert", { fields: { TYPE: "int" }, inputs: { VALUE: { block: { type: "py_input", inputs: { PROMPT: sh("text", { TEXT: "กรอกค่า: " }) } } } } }),
      K("py_convert", { fields: { TYPE: "float" } })
    ] },
    vars: { kind: "category", name: "ตัวแปร", categorystyle: "var_category", custom: "PY_VARIABLES" },
    math: { kind: "category", name: "คำนวณ", categorystyle: "math_category", contents: [
      L("ตัวเลข"), K("math_number", { fields: { NUM: 0 } }), K("py_neg"),
      L("บวก ลบ คูณ หาร ยกกำลัง"),
      L("วางลงช่องก่อน แล้วลากตัวแปรมาใส่ · ย้ายทั้งบล็อกให้จับที่ ⠿"),
      ...["ADD", "MINUS", "MULTIPLY", "DIVIDE", "POWER"].map((op) => K("py_arith", { fields: { OP: op } })),
      L("หารปัดเศษลง ( // ) และเศษจากการหาร ( % )"),
      K("py_intdiv", { fields: { OP: "//" } }), K("py_intdiv", { fields: { OP: "%" } }),
      L("ปัดเศษทศนิยม"), K("py_round")
    ] },
    text: { kind: "category", name: "ข้อความ", categorystyle: "text_category", contents: [
      K("text", { fields: { TEXT: "ข้อความ" } }),
      L("จัดรูปแบบตัวเลข (f-string)"), K("py_format"), K("py_fmt_width")
    ] },
    lib: { kind: "category", name: "ไลบรารี", categorystyle: "lib_category", contents: [
      L("นำเข้าไลบรารี (วางไว้บนสุดของโปรแกรม)"),
      K("py_import", { fields: { MOD: "math" } }), K("py_import", { fields: { MOD: "random" } }),
      L("math"),
      K("py_mathconst", { fields: { C: "math.pi" } }),
      K("py_mathfn", { fields: { FN: "math.sqrt" } }),
      K("py_mathfn", { fields: { FN: "math.radians" } }),
      K("py_mathfn", { fields: { FN: "math.sin" } }),
      K("py_mathfn2", { fields: { FN: "math.gcd" } }),
      L("random"),
      K("py_randint", { inputs: { A: num(1), B: num(100) } }), K("py_random")
    ] },
    logic: { kind: "category", name: "เงื่อนไข", categorystyle: "logic_category", contents: [
      L("if / elif / else — กดรูปเฟืองเพื่อเพิ่ม elif หรือ else"),
      K("controls_if"),
      K("controls_if", { extraState: { hasElse: true } }),
      K("controls_if", { extraState: { elseIfCount: 1, hasElse: true } }),
      K("controls_if", { extraState: { elseIfCount: 2, hasElse: true } }),
      L("เปรียบเทียบ ( == ≠ < ≤ > ≥ )"),
      K("logic_compare", { fields: { OP: "EQ" } }), K("logic_compare", { fields: { OP: "GT" } }),
      L("และ / หรือ / ไม่"),
      K("logic_operation", { fields: { OP: "AND" } }), K("logic_operation", { fields: { OP: "OR" } }), K("logic_negate"),
      K("logic_boolean", { fields: { BOOL: "TRUE" } }), K("py_in")
    ] },
    loop: { kind: "category", name: "วนซ้ำ", categorystyle: "loop_category", contents: [
      L("for กับ range"),
      K("py_for_range1", { inputs: { N: num(10) } }),
      K("py_for_range2", { inputs: { A: num(1), B: num(11) } }),
      K("py_for_range3", { inputs: { A: num(1), B: num(11), C: num(2) } }),
      L("for กับสมาชิกของลิสต์ / ข้อความ"),
      K("py_for_each")
    ] },
    loop7: { kind: "category", name: "วนซ้ำ", categorystyle: "loop_category", contents: [
      L("while — ทำซ้ำตราบที่เงื่อนไขเป็นจริง"),
      K("py_while"), K("py_break", { fields: { K: "break" } }),
      L("for กับ range"),
      K("py_for_range1", { inputs: { N: num(10) } }),
      K("py_for_range2", { inputs: { A: num(1), B: num(11) } }),
      K("py_for_range3", { inputs: { A: num(10), B: num(0), C: { shadow: { type: "math_number", fields: { NUM: -1 } } } } }),
      L("for กับสมาชิกของลิสต์ / ข้อความ"),
      K("py_for_each")
    ] },
    list: { kind: "category", name: "ลิสต์", categorystyle: "list_blocks", contents: [
      L("สร้างลิสต์ — กด ⊕ ⊖ เพิ่ม/ลดสมาชิก"),
      K("py_list", { extraState: { itemCount: 0 } }), K("py_list", { extraState: { itemCount: 3 } }),
      L("เข้าถึง / เปลี่ยนสมาชิก (ตำแหน่งเริ่มที่ 0)"),
      K("py_index", { inputs: { I: num(0) } }), K("py_setindex", { inputs: { I: num(0) } }),
      L("เมท็อดของลิสต์"), K("py_append"), K("py_sort", { fields: { REV: "True" } }),
      L("ฟังก์ชันที่ใช้กับลิสต์"),
      K("py_func1", { fields: { FN: "len" } }), K("py_func1", { fields: { FN: "sum" } }), K("py_func1", { fields: { FN: "max" } })
    ] },
    dict: { kind: "category", name: "ดิกชันนารี/เซต", categorystyle: "dict_category", contents: [
      L("ดิกชันนารี { key : value }"),
      K("py_dict", { extraState: { itemCount: 0 } }), K("py_dict", { extraState: { itemCount: 2 } }),
      K("py_index"), K("py_setindex"), K("py_dictget", { inputs: { DEF: num(0) } }), K("py_dictview", { fields: { M: "items" } }),
      L("ข้อความ → ลิสต์ของคำ"), K("py_split"),
      L("เซต { สมาชิกไม่ซ้ำ }"),
      K("py_setlit", { extraState: { itemCount: 3 } }), K("py_func1", { fields: { FN: "set" } }),
      K("py_setop", { fields: { OP: "|" } }), K("py_setop", { fields: { OP: "&" } }), K("py_setop", { fields: { OP: "-" } }),
      K("py_func1", { fields: { FN: "len" } })
    ] },
    func: { kind: "category", name: "ฟังก์ชัน", categorystyle: "func_category", contents: [
      L("นิยามฟังก์ชัน — พิมพ์ชื่อและพารามิเตอร์ได้"),
      K("py_def", { fields: { NAME: "my_func", PARAMS: "x" } }),
      K("py_return"),
      L("คืนหลายค่า: วางบล็อก , ใน return"), K("py_comma"),
      L("เรียกใช้ฟังก์ชัน — พิมพ์ชื่อให้ตรงกับที่นิยาม"),
      K("py_call", { extraState: { itemCount: 1 } })
    ] },
    np: { kind: "category", name: "NumPy", categorystyle: "np_category", contents: [
      L("นำเข้า (วางไว้บนสุด)"), K("py_import_np"),
      L("สร้างอาร์เรย์ / เมทริกซ์ — ใส่ลิสต์ (หรือลิสต์ซ้อนลิสต์)"),
      K("py_np1", { fields: { FN: "np.array" } }),
      K("py_np2", { fields: { FN: "np.arange" }, inputs: { A: num(1), B: num(11) } }),
      L("คำนวณ"),
      K("py_np1", { fields: { FN: "np.sum" } }), K("py_np1", { fields: { FN: "np.mean" } }),
      K("py_np2", { fields: { FN: "np.dot" } }),
      L("เมทริกซ์"),
      K("py_attr", { fields: { A: "T" } }), K("py_np1", { fields: { FN: "np.linalg.det" } }),
      K("py_sumaxis"), K("py_np2", { fields: { FN: "np.linalg.solve" } }),
      L("ลิสต์สำหรับสร้างอาร์เรย์"), K("py_list", { extraState: { itemCount: 3 } })
    ] }
  };
  // หมวดคำนวณแบบเต็ม (บทที่ 4 ขึ้นไป) มีฟังก์ชันพื้นฐาน abs/len/max/…
  TOOLBOX.math2 = Object.assign({}, TOOLBOX.math, { contents: TOOLBOX.math.contents.concat([L("ฟังก์ชันพื้นฐาน (คลิก ▾ เพื่อเลือก)"), K("py_func1", { fields: { FN: "abs" } })]) });
  // หมวดไลบรารีแบบย่อสำหรับบทที่ 5 (math.factorial, math.e)
  TOOLBOX.lib5 = { kind: "category", name: "ไลบรารี", categorystyle: "lib_category", contents: [
    K("py_import", { fields: { MOD: "math" } }),
    K("py_mathconst", { fields: { C: "math.e" } }), K("py_mathfn", { fields: { FN: "math.factorial" } }), K("py_mathfn", { fields: { FN: "math.sqrt" } })
  ] };
  TOOLBOX.list.categorystyle = "list_category";

  // หมวดตัวแปรแบบกำหนดเอง: สร้างตัวแปร, กำหนดค่า, +=, และตัวแปรทุกตัว
  function variablesFlyout(ws) {
    const vars = ws.getVariableMap().getAllVariables().slice().sort((a, b) => a.getName().localeCompare(b.getName()));
    const items = [{ kind: "button", text: "สร้างตัวแปรใหม่…", callbackkey: "PY_CREATE_VAR" }];
    if (vars.length) {
      const first = { id: vars[0].getId() };
      items.push(L("กำหนดค่า"), K("variables_set", { fields: { VAR: first } }));
      items.push(K("py_aug", { fields: { VAR: first, OP: "+=" }, inputs: { VALUE: num(1) } }));
      items.push(L("ใช้ค่าของตัวแปร"));
      vars.forEach((x) => items.push(K("variables_get", { fields: { VAR: { id: x.getId() } } })));
    }
    return items;
  }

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

  /* ---------------- ตรวจคำตอบ ----------------
     กรณีทดสอบ (t) รองรับ:
       input   ข้อมูลป้อนเข้า          append  โค้ดทดสอบที่ต่อท้าย (เช่น เรียกฟังก์ชัน) ตรวจเฉพาะผลลัพธ์ของส่วนนี้
       nums    ตัวเลขที่ต้องพบตามลำดับ (tol = ค่าคลาดเคลื่อนที่ยอมได้)
       text    ข้อความที่ต้องพบ         notText ข้อความที่ต้องไม่พบ     lastText/lastNot ข้อความที่ต้องมี/ต้องไม่มีในบรรทัดสุดท้าย   sets  เซตที่ต้องพบ (ไม่สนลำดับ)
       pairs   [คำ, จำนวน] ที่ต้องพบคู่กัน     minLines จำนวนบรรทัดผลลัพธ์ขั้นต่ำ
       rule    "sum3" = ต้องมีตัวเลข a, b และ a+b ตามลำดับ     any = ขอแค่รันได้และมีผลลัพธ์
       forbid  ข้อความที่ห้ามมีในโค้ด   codeRegex  รูปแบบที่โค้ดต้องมี (พร้อม codeMsg)                       */
  const MARK = "@@CHECK@@";
  const fmtNum = (n) => (Number.isInteger(n) ? String(n) : String(+n.toFixed(4)));
  function judge(t, r, code) {
    for (const f of t.forbid || []) if (code.includes(f)) return { ok: false, msg: `โจทย์ข้อนี้ห้ามใช้ <code>${esc(f)}</code>` };
    if (t.codeRegex && !new RegExp(t.codeRegex).test(code)) return { ok: false, msg: esc(t.codeMsg || "โค้ดยังไม่ตรงตามเงื่อนไขของโจทย์") };
    if (!r.ok) {
      const h = hintFor(r.error);
      return { ok: false, msg: `เกิดข้อผิดพลาด: <code>${esc(r.error.split("\n").pop())}</code>${h ? `<div class="why">💡 ${esc(h)}</div>` : ""}` };
    }
    let out = r.stdout;
    if (t.append) { const i = out.indexOf(MARK); out = i >= 0 ? out.slice(i + MARK.length) : ""; }
    const shown = `<br>โปรแกรมแสดง <code>${esc(out.trim().replace(/\n/g, " ↵ ") || "(ไม่มีผลลัพธ์)")}</code>`;
    const lines = out.split("\n").filter((x) => x.trim());
    if (t.any && !lines.length) return { ok: false, msg: "โปรแกรมไม่ได้แสดงผลอะไรเลย" };
    if (t.minLines && lines.length < t.minLines) return { ok: false, msg: `ควรแสดงผลอย่างน้อย ${t.minLines} บรรทัด — ตอนนี้แสดง ${lines.length} บรรทัด` + shown };
    if (t.text) { const miss = t.text.filter((s) => !out.includes(s)); if (miss.length) return { ok: false, msg: `ผลลัพธ์ควรมีข้อความ <code>${esc(t.text.join(" / "))}</code> — <b>ยังไม่พบ ${esc(miss.join(" / "))}</b>` + shown }; }
    if (t.notText) { const bad = t.notText.filter((s) => out.includes(s)); if (bad.length) return { ok: false, msg: `ผลลัพธ์<b>ไม่ควร</b>มีคำว่า <code>${esc(bad.join(" / "))}</code> สำหรับข้อมูลชุดนี้` + shown }; }
    if (t.lastText) {
      const last = lines[lines.length - 1] || "";
      if (!last.includes(t.lastText) || (t.lastNot || []).some((x) => last.includes(x))) return { ok: false, msg: `บรรทัดสุดท้ายของผลลัพธ์ควรแสดงเฉพาะคำตอบ <code>${esc(t.lastText)}</code>` + shown };
    }
    if (t.sets) {   // เทียบแบบเซต (ไม่สนลำดับสมาชิก) กับทุกกลุ่ม { … } หรือ [ … ] ในผลลัพธ์
      const groups = [...out.matchAll(/[{[]([^{}[\]]*)[}\]]|set\(\)/g)].map((m) => new Set((m[1] || "").match(/-?\d+(?:\.\d+)?/g)?.map(Number) || []));
      const same = (a, b) => a.size === b.length && b.every((x) => a.has(x));
      const miss = t.sets.filter((w) => !groups.some((g) => same(g, w)));
      if (miss.length) return { ok: false, msg: `ผลลัพธ์ควรมีเซต <code>${esc(t.sets.map((w) => `{${w.join(", ")}}`).join("  "))}</code> — <b>ยังไม่พบ ${esc(miss.map((w) => `{${w.join(", ")}}`).join("  "))}</b>` + shown };
    }
    if (t.pairs) {
      const miss = t.pairs.filter(([w, n]) => !new RegExp(`(^|[^A-Za-z])${w}[^A-Za-z0-9]{0,8}${n}(?![0-9])`).test(out));
      if (miss.length) return { ok: false, msg: `ควรแสดงจำนวนของแต่ละคำ — <b>ยังไม่พบ ${esc(miss.map(([w, n]) => `${w} = ${n}`).join(", "))}</b>` + shown };
    }
    const found = (out.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    if (t.rule === "sum3") {
      for (let i = 0; i < found.length; i++) for (let j = i + 1; j < found.length; j++) {
        if (found[i] < 1 || found[i] > 100 || found[j] < 1 || found[j] > 100) continue;
        for (let k = j + 1; k < found.length; k++) if (found[k] === found[i] + found[j]) return { ok: true };
      }
      return { ok: false, msg: "ควรแสดงโจทย์ (เลขสุ่ม 2 จำนวนในช่วง 1–100) ด้วย print( ) และแสดงคำตอบที่ถูกต้องหลังรับคำตอบ" + shown };
    }
    if (t.nums) {
      const tol = t.tol || 1e-6;
      let i = 0;
      for (const x of found) if (i < t.nums.length && Math.abs(x - t.nums[i]) <= tol) i++;
      if (i < t.nums.length) {
        const want = esc(t.nums.map(fmtNum).join(", "));
        const miss = t.nums.filter((n) => !found.some((x) => Math.abs(x - n) <= tol));
        if (!miss.length) return { ok: false, msg: `ผลลัพธ์ควรมีค่า <code>${want}</code> ตามลำดับ — ลำดับการแสดงผลยังไม่ถูกต้อง` + shown };
        return { ok: false, msg: `ผลลัพธ์ควรมีค่า <code>${want}</code> — <b>ยังไม่พบ ${esc(miss.map(fmtNum).join(", "))}</b>` + shown };
      }
    }
    return { ok: true };
  }
  window.__pgJudge = judge; // ใช้ในการทดสอบอัตโนมัติ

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
      ws.registerToolboxCategoryCallback("PY_VARIABLES", variablesFlyout);
      ws.registerButtonCallback("PY_CREATE_VAR", (btn) => B.Variables.createVariableButtonHandler(btn.getTargetWorkspace()));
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
        const full = t.append ? `${code}\nprint(${JSON.stringify(MARK)})\n${t.append}` : code;
        let ev = null, r = null;
        for (let rep = 0; rep < (t.repeat || 1); rep++) {   // โจทย์สุ่ม: รันหลายครั้ง
          r = await runPython(full, t.input || "", null);
          if (current !== token) return;
          ev = judge(t, r, code);
          if (!ev.ok) break;
        }
        const ok = ev.ok;
        if (ok) pass++;
        const what = t.show ? `ทดสอบ: <code>${esc(t.show)}</code>` : t.input ? `ข้อมูลป้อนเข้า: <code>${esc(t.input.replace(/\n/g, " ↵ "))}</code>` : "ไม่มีข้อมูลป้อนเข้า";
        rows.push(`<div class="pg-test ${ok ? "ok" : "bad"}">
          <span class="mk">${ok ? "✓" : "✗"}</span>
          <div><b>กรณีทดสอบที่ ${i + 1}</b> · ${what}
          <div class="sub">${ok ? "ผลลัพธ์ถูกต้อง" : ev.msg}</div></div>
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

  // ชนิดบล็อกทั้งหมดที่มีในเมนูของบท (ใช้ตรวจว่าบล็อกครบสำหรับทำโจทย์)
  window.__pgToolboxTypes = (chId) => {
    const ch = P().find((c) => c.id === chId), types = new Set();
    const walk = (x) => { if (Array.isArray(x)) return x.forEach(walk); if (x && typeof x === "object") { if (x.type) types.add(x.type); Object.values(x).forEach(walk); } };
    ch.tools.forEach((t) => (t === "vars" ? ["variables_set", "variables_get", "py_aug"].forEach((z) => types.add(z)) : walk(TOOLBOX[t].contents)));
    return [...types];
  };
  window.Playground = { renderList, renderEditor, unmount };
})();
