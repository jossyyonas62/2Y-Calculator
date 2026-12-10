(function () {
  "use strict";
  const STORAGE = { history: "2ycalc.history.v2", memory: "2ycalc.memory.v2", angle: "2ycalc.angle.v2" };
  const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷", "^": "^" };
  const state = { current: "0", accumulator: null, operator: null, fresh: true, expression: "", history: [], memory: 0, degrees: true };
  const $ = id => document.getElementById(id);
  const safeRead = (key, fallback) => { try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } };
  const safeWrite = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable or full. */ } };
  const clean = number => {
    if (typeof number !== "number" || !Number.isFinite(number)) return "Error";
    if (Object.is(number, -0)) number = 0;
    return Number(number.toPrecision(12)).toString();
  };
  const format = value => {
    if (value === "Error") return value;
    const [mantissa, exponent] = String(value).split("e");
    const negative = mantissa.startsWith("-");
    const unsigned = negative ? mantissa.slice(1) : mantissa;
    const [integer, decimal] = unsigned.split(".");
    const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${negative ? "-" : ""}${grouped}${decimal !== undefined ? `.${decimal}` : ""}${exponent !== undefined ? `e${exponent}` : ""}`;
  };
  const persistHistory = () => safeWrite(STORAGE.history, state.history.slice(-100));
  const render = () => {
    $("value").textContent = format(state.current);
    $("expression").textContent = state.expression;
    $("memoryFlag").textContent = state.memory !== 0 ? "M" : "";
    $("angleFlag").textContent = state.degrees ? "DEG" : "RAD";
    $("angleToggle").textContent = state.degrees ? "Degrees" : "Radians";
    $("angleToggle").setAttribute("aria-pressed", String(state.degrees));
    const list = $("historyList");
    list.replaceChildren();
    if (!state.history.length) {
      const empty = document.createElement("p"); empty.className = "empty"; empty.textContent = "Your calculations will appear here."; list.append(empty); return;
    }
    [...state.history].reverse().forEach((entry, index) => {
      const item = document.createElement("div"); item.className = "history-item"; item.tabIndex = 0; item.setAttribute("role", "button");
      item.setAttribute("aria-label", `Use result ${entry.result} from ${entry.expression}`);
      const small = document.createElement("small"); small.textContent = entry.expression;
      const strong = document.createElement("strong"); strong.textContent = format(entry.result);
      item.append(small, strong);
      const use = () => { state.current = entry.result; state.accumulator = null; state.operator = null; state.fresh = true; state.expression = ""; render(); };
      item.addEventListener("click", use); item.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); use(); } });
      list.append(item);
    });
  };
  const addHistory = (expression, result) => { state.history.push({ expression, result, at: Date.now() }); state.history = state.history.slice(-100); persistHistory(); };
  const calculate = (a, b, operator) => {
    a = Number(a); b = Number(b);
    switch (operator) {
      case "+": return a + b; case "-": return a - b; case "*": return a * b;
      case "/": return b === 0 ? NaN : a / b; case "^": return Math.pow(a, b); default: return b;
    }
  };
  const reset = () => { state.current = "0"; state.accumulator = null; state.operator = null; state.fresh = true; state.expression = ""; };
  const inputDigit = digit => {
    if (state.current === "Error") state.current = "0";
    if (state.fresh) { state.current = digit; state.fresh = false; }
    else if (state.current.replace(/[-.]/g, "").length < 15) state.current = state.current === "0" ? digit : state.current + digit;
    render();
  };
  const inputDot = () => {
    if (state.current === "Error") state.current = "0";
    if (state.fresh) { state.current = "0."; state.fresh = false; }
    else if (!state.current.includes(".")) state.current += ".";
    render();
  };
  const setOperator = next => {
    if (state.current === "Error") return;
    if (state.operator && !state.fresh) {
      const result = clean(calculate(state.accumulator, state.current, state.operator));
      if (result === "Error") { state.current = "Error"; state.accumulator = null; state.operator = null; state.fresh = true; state.expression = "Cannot divide by zero or calculate this result"; render(); return; }
      state.accumulator = result; state.current = result;
    } else if (state.accumulator === null || state.operator === null) state.accumulator = state.current;
    state.operator = next; state.fresh = true; state.expression = `${format(state.accumulator)} ${symbols[next]}`; render();
  };
  const equals = () => {
    if (state.operator === null || state.current === "Error") return;
    const expression = `${format(state.accumulator)} ${symbols[state.operator]} ${format(state.current)}`;
    const result = clean(calculate(state.accumulator, state.current, state.operator));
    if (result === "Error") { state.current = "Error"; state.expression = "Invalid operation (check division by zero or exponent)"; }
    else { state.current = result; state.expression = `${expression} =`; addHistory(expression, result); }
    state.accumulator = null; state.operator = null; state.fresh = true; render();
  };
  const trig = (fn, x) => {
    const radians = state.degrees ? x * Math.PI / 180 : x;
    const result = fn(radians);
    return Math.abs(result) < 1e-12 ? 0 : result;
  };
  const functions = {
    sin: { label: "sin", run: x => trig(Math.sin, x) }, cos: { label: "cos", run: x => trig(Math.cos, x) },
    tan: { label: "tan", run: x => { const normalized = state.degrees ? ((x % 180) + 180) % 180 : ((x % Math.PI) + Math.PI) % Math.PI; const pole = state.degrees ? 90 : Math.PI / 2; if (Math.abs(normalized - pole) < 1e-10) return NaN; return trig(Math.tan, x); } },
    ln: { label: "ln", run: x => x > 0 ? Math.log(x) : NaN }, log: { label: "log", run: x => x > 0 ? Math.log10(x) : NaN },
    sqrt: { label: "√", run: x => x >= 0 ? Math.sqrt(x) : NaN }, square: { label: "sqr", run: x => x * x },
    inverse: { label: "1/", run: x => x !== 0 ? 1 / x : NaN },
    factorial: { label: "fact", run: x => { if (!Number.isInteger(x) || x < 0 || x > 170) return NaN; let result = 1; for (let i = 2; i <= x; i++) result *= i; return result; } }
  };
  const unary = key => {
    if (state.current === "Error") return;
    const fn = functions[key]; if (!fn) return;
    const argument = state.current; const result = clean(fn.run(Number(argument)));
    const expression = `${fn.label}(${format(argument)})`;
    state.current = result; state.fresh = true;
    if (result === "Error") state.expression = `Invalid input for ${fn.label}`;
    else { state.expression = expression; addHistory(expression, result); }
    render();
  };
  const percentage = () => {
    if (state.current === "Error") return;
    const amount = Number(state.current);
    let result;
    if (state.operator === "+" || state.operator === "-") result = Number(state.accumulator) * amount / 100;
    else result = amount / 100;
    state.current = clean(result); state.fresh = true; render();
  };
  const constant = key => { state.current = clean(key === "pi" ? Math.PI : Math.E); state.fresh = true; render(); };
  const memory = action => {
    const value = Number(state.current);
    if (action === "mc") state.memory = 0;
    else if (action === "mr") { state.current = clean(state.memory); state.fresh = true; }
    else if (state.current !== "Error") state.memory = Number(clean(state.memory + (action === "mplus" ? value : -value)));
    safeWrite(STORAGE.memory, state.memory); render();
  };
  const action = key => {
    if (key === "clear") { reset(); render(); }
    else if (key === "dot") inputDot(); else if (key === "equals") equals();
    else if (key === "percent") percentage();
    else if (key === "sign" && state.current !== "0" && state.current !== "Error") { state.current = state.current.startsWith("-") ? state.current.slice(1) : `-${state.current}`; render(); }
    else if (key === "backspace" && !state.fresh && state.current !== "Error") { state.current = state.current.length > 1 && !(state.current.length === 2 && state.current[0] === "-") ? state.current.slice(0, -1) : "0"; if (state.current === "0") state.fresh = true; render(); }
  };
  const handleButtons = event => {
    const button = event.target.closest("button"); if (!button) return;
    const { d, o, a, f, c, m } = button.dataset;
    if (d !== undefined) inputDigit(d); else if (o) setOperator(o); else if (a) action(a); else if (f) unary(f); else if (c) constant(c); else if (m) memory(m);
  };
  $("numberKeys").addEventListener("click", handleButtons); $("scientificKeys").addEventListener("click", handleButtons); $("memoryKeys").addEventListener("click", handleButtons);
  document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey || $("converterPanel").hidden === false || /^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)) return;
    const key = event.key;
    if (/^[0-9]$/.test(key)) inputDigit(key); else if (key === ".") inputDot();
    else if (["+", "-", "*", "/", "^"].includes(key)) { setOperator(key); event.preventDefault(); }
    else if (key === "Enter" || key === "=") { equals(); event.preventDefault(); }
    else if (key === "Backspace") action("backspace"); else if (key === "Escape") action("clear"); else if (key === "%") percentage();
  });
  $("angleToggle").addEventListener("click", () => { state.degrees = !state.degrees; safeWrite(STORAGE.angle, state.degrees); render(); });
  $("sciToggle").addEventListener("click", event => { const hidden = !$("scientificKeys").hidden; $("scientificKeys").hidden = hidden; event.currentTarget.setAttribute("aria-pressed", String(!hidden)); event.currentTarget.classList.toggle("active", !hidden); });
  $("clearHistory").addEventListener("click", () => { state.history = []; persistHistory(); render(); });
  $("clearFromMenu").addEventListener("click", () => { state.history = []; persistHistory(); render(); window.AppUI?.toast("History cleared"); window.AppUI?.closeMenu(); });
  $("exportHistory").addEventListener("click", () => {
    if (!state.history.length) { window.AppUI?.toast("There is no history to export"); return; }
    const lines = ["Expression,Result,Date", ...state.history.map(item => `"${item.expression.replace(/"/g, '""')}","${item.result}","${new Date(item.at).toISOString()}"`)];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }); const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = "2y-calculator-history.csv"; link.click(); URL.revokeObjectURL(url);
  });
  state.history = safeRead(STORAGE.history, []).filter(item => item && typeof item.expression === "string" && typeof item.result === "string").slice(-100);
  state.memory = Number(safeRead(STORAGE.memory, 0)); if (!Number.isFinite(state.memory)) state.memory = 0;
  state.degrees = safeRead(STORAGE.angle, true) !== false;
  window.Calculator = { getCurrent: () => state.current, render, reset };
  render();
})();
