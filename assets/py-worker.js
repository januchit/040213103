// รัน Python (Pyodide) ใน Web Worker แยกจากหน้าเว็บ — ป้องกันหน้าค้างเมื่อโค้ดวนไม่รู้จบ
import { loadPyodide } from "./vendor/pyodide/pyodide.mjs";

let py = null;
const ready = (async () => {
  py = await loadPyodide({
    indexURL: new URL("vendor/pyodide/", self.location.href).href,
    // แพ็กเกจเสริม (เช่น NumPy) โหลดจาก CDN ของ Pyodide เมื่อใช้งานครั้งแรก
    packageBaseUrl: "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/"
  });
  py.runPython(`
import builtins, sys
def __make_input(js_prompt, js_next, js_echo):
    def _input(prompt=""):
        js_prompt(str(prompt))
        line = js_next()
        if line is None:
            raise EOFError("ข้อมูลป้อนเข้า (input) ไม่พอ")
        js_echo(line)
        return line
    return _input
`);
  postMessage({ type: "ready" });
})().catch((e) => postMessage({ type: "fatal", text: String(e) }));

onmessage = async (ev) => {
  const { id, code, stdin } = ev.data;
  await ready;
  const lines = (stdin || "").replace(/\r/g, "").split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  let li = 0;
  const out = [];
  const send = (kind, text) => postMessage({ type: "out", id, kind, text });
  const dec = new TextDecoder();
  py.setStdout({ write: (buf) => { const t = dec.decode(buf, { stream: true }); out.push(t); send("out", t); return buf.length; } });
  py.setStderr({ write: (buf) => { send("err", dec.decode(buf)); return buf.length; } });
  const mk = py.globals.get("__make_input");
  const inp = mk((p) => send("prompt", p), () => (li < lines.length ? lines[li++] : undefined), (l) => send("echo", l + "\n"));
  py.globals.get("builtins").input = inp;
  mk.destroy();
  try {
    if (/\bnumpy\b/.test(code) && !self.__np) {
      send("prompt", "(กำลังโหลด NumPy ครั้งแรก…)\n");
      await py.loadPackage("numpy", { messageCallback: () => {}, errorCallback: () => {} });
      self.__np = true;
    }
    // ล้างตัวแปรจากการรันครั้งก่อน
    py.runPython("for __k in [k for k in globals() if not k.startswith('__') and k not in ('builtins','sys')]: del globals()[__k]");
    await py.runPythonAsync(code);
    postMessage({ type: "done", id, ok: true, stdout: out.join("") });
  } catch (e) {
    let msg = String(e.message || e);
    // ตัดส่วน traceback ภายใน Pyodide ออก ให้เหลือเฉพาะส่วนของโค้ดนักศึกษา
    const i = msg.indexOf('File "<exec>"');
    if (i >= 0) msg = "Traceback (most recent call last):\n  " + msg.slice(i);
    postMessage({ type: "done", id, ok: false, error: msg.trim(), stdout: out.join("") });
  }
};
