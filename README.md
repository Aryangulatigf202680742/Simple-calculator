# Simple Calculator

A clean, responsive calculator that performs addition, subtraction, multiplication and division through an interactive interface. Expressions are evaluated with a hand-written parser, so `eval()` is never used.

## Features

- Addition, subtraction, multiplication and division
- Decimal numbers, percent, backspace and clear
- Correct operator precedence (`2+3×4 = 14`)
- Live result preview while typing
- Divide-by-zero and invalid-input handling
- Full keyboard support (digits, `+ - * /`, Enter, Backspace, Esc)
- Responsive layout for desktop and mobile

## Tech stack

HTML5, CSS3, vanilla JavaScript (no frameworks, no build step).

## How to run

Open `index.html` in any modern browser, or serve the folder locally:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Live demo

https://YOUR-USERNAME.github.io/simple-calculator/

## Project structure

```
simple-calculator/
├── index.html
├── style.css
├── script.js
├── README.md
├── LICENSE
└── .gitignore
```

## License

MIT. See [LICENSE](LICENSE).
