# Manual test checklist

| Area | Test | Expected result |
|---|---|---|
| Arithmetic | `12 + 8 =` | `20` |
| Arithmetic | `9 / 0 =` | Error state, never Infinity |
| Arithmetic | `2 ^ 3 =` | `8` |
| Percentage | `200 + 10% =` | `220` |
| Percentage | `200 - 10% =` | `180` |
| Percentage | `50 %` | `0.5` |
| Scientific | `sin(30)` in DEG | `0.5` |
| Scientific | `sqrt(-1)` | Error state |
| Scientific | `ln(0)` | Error state |
| Scientific | `5!` | `120` |
| Scientific | `171!` | Error state |
| Scientific | `tan(90)` in DEG | Error state |
| Memory | Enter `25`, press M+, AC, MR | `25` |
| Persistence | Reload after a calculation | History remains |
| Persistence | Change theme and reload | Theme remains |
| Converter | `0 °C` to `°F` | `32 °F` |
| Converter | `100 °C` to `°F` | `212 °F` |
| Converter | `-40 °C` to `°F` | `-40 °F` |
| Converter | `-300 °C` to `K` | Validation message |
| History | Export after calculations | CSV file downloads |
| Keyboard | Enter `2 + 3`, press Enter | `5` |
