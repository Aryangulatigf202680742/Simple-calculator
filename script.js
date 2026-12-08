(function () {
  'use strict';

  var exprEl = document.getElementById('expression');
  var resEl = document.getElementById('result');
  var expr = '';
  var justEvaluated = false;

  var OPERATORS = '+-×÷';

  /* ---------- Safe expression evaluator (no eval) ---------- */

  function tokenize(s) {
    var tokens = [];
    var i = 0;
    while (i < s.length) {
      var c = s[i];
      if (/[0-9.]/.test(c)) {
        var n = '';
        while (i < s.length && /[0-9.]/.test(s[i])) n += s[i++];
        if ((n.match(/\./g) || []).length > 1 || n === '.') throw new Error('Invalid number');
        tokens.push({ type: 'num', value: parseFloat(n) });
      } else if (OPERATORS.indexOf(c) !== -1) {
        tokens.push({ type: 'op', value: c });
        i++;
      } else if (c === '%') {
        tokens.push({ type: 'pct' });
        i++;
      } else {
        throw new Error('Invalid input');
      }
    }
    return tokens;
  }

  // Grammar:
  //   expression := term (('+' | '-') term)*
  //   term       := unary (('×' | '÷') unary)*
  //   unary      := ('+' | '-') unary | postfix
  //   postfix    := number '%'*
  function evaluate(s) {
    var tokens = tokenize(s);
    var pos = 0;

    function peek() { return tokens[pos]; }
    function isOp(t, values) { return t && t.type === 'op' && values.indexOf(t.value) !== -1; }

    function parseExpression() {
      var left = parseTerm();
      while (isOp(peek(), '+-')) {
        var op = tokens[pos++].value;
        var right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      var left = parseUnary();
      while (isOp(peek(), '×÷')) {
        var op = tokens[pos++].value;
        var right = parseUnary();
        if (op === '÷') {
          if (right === 0) throw new Error('Cannot divide by zero');
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parseUnary() {
      if (isOp(peek(), '+-')) {
        var op = tokens[pos++].value;
        var v = parseUnary();
        return op === '-' ? -v : v;
      }
      return parsePostfix();
    }

    function parsePostfix() {
      var t = tokens[pos++];
      if (!t || t.type !== 'num') throw new Error('Incomplete expression');
      var value = t.value;
      while (peek() && peek().type === 'pct') {
        pos++;
        value = value / 100;
      }
      return value;
    }

    var result = parseExpression();
    if (pos < tokens.length) throw new Error('Invalid expression');
    return result;
  }

  function format(n) {
    if (!isFinite(n)) throw new Error('Result too large');
    return String(parseFloat(n.toPrecision(12)));
  }

  /* ---------- UI ---------- */

  function render(previewOnly) {
    exprEl.textContent = expr || ' ';
    if (previewOnly !== false) {
      if (!expr) {
        setResult('0');
        return;
      }
      try {
        setResult(format(evaluate(expr)));
      } catch (e) {
        // Incomplete expression while typing: keep the last good preview quietly.
      }
    }
  }

  function setResult(text, isError) {
    resEl.textContent = text;
    resEl.classList.toggle('error', !!isError);
  }

  function currentNumberSegment() {
    var i = expr.length - 1;
    while (i >= 0 && /[0-9.]/.test(expr[i])) i--;
    return expr.slice(i + 1);
  }

  function lastChar() { return expr[expr.length - 1]; }

  function inputDigit(d) {
    if (justEvaluated) {
      expr = '';
      justEvaluated = false;
    }
    if (lastChar() === '%') return;
    var seg = currentNumberSegment();
    if (seg === '0' && d !== '.') {
      expr = expr.slice(0, -1);
    }
    expr += d;
    render();
  }

  function inputDecimal() {
    if (justEvaluated) {
      expr = '';
      justEvaluated = false;
    }
    if (lastChar() === '%') return;
    var seg = currentNumberSegment();
    if (seg.indexOf('.') !== -1) return;
    if (seg === '') expr += '0';
    expr += '.';
    render();
  }

  function inputOperator(op) {
    justEvaluated = false;
    if (expr === '') {
      if (op === '-') { expr = '-'; render(); }
      return;
    }
    if (expr === '-') return;
    if (OPERATORS.indexOf(lastChar()) !== -1) {
      var prev = lastChar();
      var beforePrev = expr[expr.length - 2];
      if (op === '-' && (prev === '×' || prev === '÷')) {
        // Allow a negative number after × or ÷, e.g. 3×-2
        expr += op;
      } else {
        // Replace the previous operator; also drop a negative sign that followed × or ÷.
        if (prev === '-' && (beforePrev === '×' || beforePrev === '÷')) expr = expr.slice(0, -1);
        expr = expr.slice(0, -1) + op;
      }
    } else {
      expr += op;
    }
    render();
  }

  function inputPercent() {
    justEvaluated = false;
    if (expr === '' || OPERATORS.indexOf(lastChar()) !== -1 || lastChar() === '.') return;
    expr += '%';
    render();
  }

  function backspace() {
    if (justEvaluated) {
      clearAll();
      return;
    }
    expr = expr.slice(0, -1);
    render();
  }

  function clearAll() {
    expr = '';
    justEvaluated = false;
    setResult('0');
    render(false);
  }

  function equals() {
    if (!expr) return;
    // Drop a trailing operator, e.g. "5+" -> "5"
    var working = expr;
    while (working && (OPERATORS.indexOf(working[working.length - 1]) !== -1 || working[working.length - 1] === '.')) {
      working = working.slice(0, -1);
    }
    if (!working) return;
    try {
      var result = format(evaluate(working));
      exprEl.textContent = working + ' =';
      setResult(result);
      expr = result;
      justEvaluated = true;
    } catch (e) {
      setResult(e.message, true);
      expr = '';
      justEvaluated = false;
    }
  }

  /* ---------- Events ---------- */

  document.querySelector('.keys').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    var value = btn.getAttribute('data-value');

    if (action === 'clear') clearAll();
    else if (action === 'backspace') backspace();
    else if (action === 'equals') equals();
    else if (value === '.') inputDecimal();
    else if (value === '%') inputPercent();
    else if (OPERATORS.indexOf(value) !== -1) inputOperator(value);
    else if (value !== null) inputDigit(value);
  });

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (/^[0-9]$/.test(k)) inputDigit(k);
    else if (k === '.') inputDecimal();
    else if (k === '+') inputOperator('+');
    else if (k === '-') inputOperator('-');
    else if (k === '*' || k === 'x' || k === 'X') inputOperator('×');
    else if (k === '/') { e.preventDefault(); inputOperator('÷'); }
    else if (k === '%') inputPercent();
    else if (k === 'Enter' || k === '=') { e.preventDefault(); equals(); }
    else if (k === 'Backspace') backspace();
    else if (k === 'Escape' || k === 'Delete') clearAll();
  });

  render(false);
})();
