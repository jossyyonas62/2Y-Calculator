# 2Y Calculator V2

A responsive scientific calculator and unit converter built with vanilla HTML, CSS, and JavaScript. This version keeps the original retro calculator look while separating the code into maintainable files.

## Features

- Basic arithmetic: addition, subtraction, multiplication, division, and powers
- Scientific functions: sine, cosine, tangent, logarithms, square root, square, reciprocal, and factorial
- Degree/radian mode
- Percentage calculations (for addition/subtraction, the percentage is calculated from the first operand)
- Memory keys: MC, MR, M+, and M−
- Calculation history with local persistence and CSV export
- Length, weight, volume, and temperature conversion
- Light/dark theme preference saved between visits
- Keyboard input, responsive layout, and share/copy actions
- About section with developer profile and email contact links
- No external libraries or network dependencies

## Run locally

No build step is required. Open `index.html` in a modern browser. For the most consistent browser behavior, serve the folder with a local static server, for example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `0`–`9` | Enter a digit |
| `.` | Decimal point |
| `+ - * / ^` | Select an operation |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete last digit |
| `Escape` | Clear current calculation |
| `%` | Percentage |

## Notes on percentage behavior

For `A + B%` and `A - B%`, the app calculates B percent of A. For example, `200 + 10%` gives `220`, and `200 - 10%` gives `180`. In other contexts, `%` converts the current number to a fraction of 100.

## Project structure

```text
2Y-Calculator-V2/
├── index.html
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── app.js
    ├── calculator.js
    └── converter.js
```

## Limitations

- Arithmetic is performed using JavaScript floating-point numbers, so extremely precise decimal or financial calculations should use a decimal arithmetic library.
- History is stored in the current browser's local storage and is not synchronized between devices.
- This is a client-side app; it has no account system or cloud backup.

## Developer

**Yosef Yonas**

- GitHub: https://github.com/jossyyonas62
- Email: Jossyyonas62@gmail.com

The GitHub and email links are also available from the in-app menu and About section.


## Install on Android (PWA)

1. Publish this folder to a static HTTPS host such as GitHub Pages.
2. Open the published HTTPS address in Chrome on Android.
3. Open Chrome's menu and choose **Install app** or **Add to Home screen**.
4. Confirm the installation. The app will appear on your home screen.

The app includes a web app manifest, app icons, and a service worker. It can load offline after the first successful online visit and service-worker installation.

For iPhone, open the HTTPS site in Safari, tap **Share**, then choose **Add to Home Screen**.
