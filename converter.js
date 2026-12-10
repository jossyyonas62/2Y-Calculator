(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const units = {
    Length: { m:1, km:1000, cm:0.01, mm:0.001, mi:1609.344, yd:0.9144, ft:0.3048, in:0.0254 },
    Weight: { kg:1, g:0.001, lb:0.45359237, oz:0.028349523125 },
    Volume: { L:1, mL:0.001, "gal (US)":3.785411784, cup:0.2365882365, "fl oz":0.0295735295625 },
    Temperature: { "°C":1, "°F":1, K:1 }
  };
  const clean = value => Number.isFinite(value) ? Number(value.toPrecision(12)).toString() : "Error";
  const format = value => { const [whole, decimal] = String(value).split("."); return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (decimal !== undefined ? `.${decimal}` : ""); };
  const fillUnits = () => {
    const names = Object.keys(units[$("category").value]);
    [$("fromUnit"), $("toUnit")].forEach((select, index) => { select.replaceChildren(); names.forEach(name => { const option = document.createElement("option"); option.value = name; option.textContent = name; select.append(option); }); select.selectedIndex = Math.min(index, names.length - 1); });
    convert();
  };
  const convert = () => {
    const category = $("category").value, from = $("fromUnit").value, to = $("toUnit").value, raw = $("inputValue").value;
    if (raw.trim() === "" || !Number.isFinite(Number(raw))) { $("conversionOutput").textContent = "–"; $("conversionExpression").textContent = "Enter a valid number"; return; }
    const value = Number(raw); let result;
    if (category === "Temperature") {
      const kelvin = from === "°C" ? value + 273.15 : from === "°F" ? (value - 32) * 5 / 9 + 273.15 : value;
      if (kelvin < 0) { $("conversionOutput").textContent = "–"; $("conversionExpression").textContent = "Temperature cannot be below absolute zero"; return; }
      result = to === "°C" ? kelvin - 273.15 : to === "°F" ? (kelvin - 273.15) * 9 / 5 + 32 : kelvin;
    } else result = value * units[category][from] / units[category][to];
    const formatted = clean(result);
    $("conversionExpression").textContent = `${format(clean(value))} ${from} =`;
    $("conversionOutput").textContent = formatted === "Error" ? "Out of range" : `${format(formatted)} ${to}`;
  };
  $("category").addEventListener("change", fillUnits);
  ["inputValue", "fromUnit", "toUnit"].forEach(id => { $(id).addEventListener("input", convert); $(id).addEventListener("change", convert); });
  $("swapUnits").addEventListener("click", () => { const from = $("fromUnit").selectedIndex; $("fromUnit").selectedIndex = $("toUnit").selectedIndex; $("toUnit").selectedIndex = from; convert(); });
  fillUnits();
})();
