// ============================================================
// CONFIG
// ============================================================
const MASTERY_THRESHOLD = 0.9;
const DRILL_COUNT = 10;
const STORAGE_KEY = 'math-frontier';

const MASTERY_LEVELS = {
  NOT_STARTED: 'not_started',
  LEARNING: 'learning',
  DRILLING: 'drilling',
  MASTERED: 'mastered'
};

// ============================================================
// MODULES — Grouping for the skill tree
// ============================================================
const MODULES = [
  { id: 'arithmetic', name: 'Arithmetic', color: '#2c5282' },
  { id: 'algebra', name: 'Algebra', color: '#2b6cb0' },
  { id: 'geometry', name: 'Geometry', color: '#285e61' },
  { id: 'trigonometry', name: 'Trigonometry', color: '#2c7a7b' },
  { id: 'calculus', name: 'Calculus', color: '#553c9a' },
  { id: 'probability', name: 'Probability & Statistics', color: '#744210' },
  { id: 'linear_algebra', name: 'Linear Algebra', color: '#9b2c2c' },
  { id: 'ml_math', name: 'ML Math', color: '#1a202c' },
];

// ============================================================
// TOPICS — Full skill tree from basics to ML
// ============================================================
const TOPICS = [
  // --- ARITHMETIC ---
  { id: 'add_sub', module: 'arithmetic', name: 'Addition & Subtraction', desc: 'Whole numbers, carrying, borrowing', prereqs: [],
    levels: [
      { name: 'Single digit', gen: () => genAddSub(1, 9, 1, 9) },
      { name: 'Double digit', gen: () => genAddSub(10, 99, 10, 99) },
      { name: 'Triple digit', gen: () => genAddSub(100, 999, 100, 999) },
    ]},
  { id: 'mul_div', module: 'arithmetic', name: 'Multiplication & Division', desc: 'Times tables through long division', prereqs: ['add_sub'],
    levels: [
      { name: 'Basic facts', gen: () => genMulDiv(2, 12, 2, 12) },
      { name: 'Double x single', gen: () => genMulDiv(10, 99, 2, 9) },
      { name: 'Double x double', gen: () => genMulDiv(10, 50, 10, 50) },
    ]},
  { id: 'fractions', module: 'arithmetic', name: 'Fractions', desc: 'Simplify, add, subtract, multiply, divide', prereqs: ['mul_div'],
    levels: [
      { name: 'Simplify', gen: genFractionSimplify },
      { name: 'Add & subtract', gen: genFractionAddSub },
      { name: 'Multiply & divide', gen: genFractionMulDiv },
    ]},
  { id: 'decimals', module: 'arithmetic', name: 'Decimals', desc: 'Place value, operations', prereqs: ['fractions'],
    levels: [
      { name: 'Place value', gen: genDecimalPlace },
      { name: 'Add & subtract', gen: genDecimalAddSub },
      { name: 'Multiply & divide', gen: genDecimalMulDiv },
    ]},
  { id: 'percentages', module: 'arithmetic', name: 'Percentages', desc: 'Percent of a number, increase, decrease', prereqs: ['decimals'],
    levels: [
      { name: 'Basic percentage', gen: genPercentBasic },
      { name: 'Increase & decrease', gen: genPercentChange },
    ]},
  { id: 'ratios', module: 'arithmetic', name: 'Ratios & Proportions', desc: 'Simplify, scale, solve', prereqs: ['fractions'],
    levels: [
      { name: 'Simplify', gen: genRatioSimplify },
      { name: 'Proportions', gen: genProportion },
    ]},

  // --- ALGEBRA ---
  { id: 'variables', module: 'algebra', name: 'Variables & Expressions', desc: 'Evaluate and simplify expressions', prereqs: ['mul_div'],
    levels: [
      { name: 'Evaluate', gen: genEvaluateExpr },
      { name: 'One-step solve', gen: genOneStepEq },
    ]},
  { id: 'linear_eq', module: 'algebra', name: 'Linear Equations', desc: 'Solve one- and two-step equations', prereqs: ['variables'],
    levels: [
      { name: 'Two-step', gen: genTwoStepEq },
      { name: 'Both sides', gen: genBothSidesEq },
    ]},
  { id: 'quadratics', module: 'algebra', name: 'Quadratics', desc: 'Factor, complete the square, quadratic formula', prereqs: ['linear_eq'],
    levels: [
      { name: 'Perfect squares', gen: genPerfectSquare },
      { name: 'Factoring', gen: genQuadraticFactor },
    ]},

  // --- GEOMETRY ---
  { id: 'angles', module: 'geometry', name: 'Angles & Triangles', desc: 'Angle sums, complements, supplements', prereqs: ['add_sub'],
    levels: [
      { name: 'Complements & supplements', gen: genAngleComplement },
      { name: 'Triangle angles', gen: genTriangleAngle },
    ]},
  { id: 'area_volume', module: 'geometry', name: 'Area & Volume', desc: 'Rectangles, triangles, circles, cubes', prereqs: ['mul_div'],
    levels: [
      { name: 'Rectangles & triangles', gen: genAreaBasic },
      { name: 'Circles & volume', gen: genAreaCircleVol },
    ]},
  { id: 'coord_geometry', module: 'geometry', name: 'Coordinate Geometry', desc: 'Slope, distance, midpoint', prereqs: ['linear_eq'],
    levels: [
      { name: 'Slope', gen: genSlope },
      { name: 'Distance', gen: genDistance },
    ]},

  // --- TRIGONOMETRY ---
  { id: 'trig_basics', module: 'trigonometry', name: 'Trig Functions', desc: 'sin, cos, tan of standard angles', prereqs: ['angles', 'ratios'],
    levels: [
      { name: 'Standard angles', gen: genTrigStandard },
      { name: 'Right triangles', gen: genTrigRightTriangle },
    ]},
  { id: 'trig_identities', module: 'trigonometry', name: 'Trig Identities', desc: 'Pythagorean identity, double angle', prereqs: ['trig_basics'],
    levels: [
      { name: 'Pythagorean', gen: genTrigIdentity },
    ]},

  // --- CALCULUS ---
  { id: 'limits', module: 'calculus', name: 'Limits', desc: 'Evaluate limits of polynomial functions', prereqs: ['quadratics'],
    levels: [
      { name: 'Direct substitution', gen: genLimitDirect },
      { name: 'Polynomial', gen: genLimitPoly },
    ]},
  { id: 'derivatives', module: 'calculus', name: 'Derivatives', desc: 'Power rule, product rule, chain rule', prereqs: ['limits'],
    levels: [
      { name: 'Power rule', gen: genDerivativePower },
      { name: 'Polynomial', gen: genDerivativePoly },
    ]},
  { id: 'integrals', module: 'calculus', name: 'Integrals', desc: 'Definite integrals, power rule', prereqs: ['derivatives'],
    levels: [
      { name: 'Power rule', gen: genIntegralPower },
      { name: 'Definite', gen: genIntegralDefinite },
    ]},

  // --- PROBABILITY & STATISTICS ---
  { id: 'combinatorics', module: 'probability', name: 'Combinatorics', desc: 'Factorials, permutations, combinations', prereqs: ['mul_div'],
    levels: [
      { name: 'Factorials', gen: genFactorial },
      { name: 'Combinations', gen: genCombination },
    ]},
  { id: 'basic_probability', module: 'probability', name: 'Probability', desc: 'Single events, complementary probability', prereqs: ['combinatorics', 'fractions'],
    levels: [
      { name: 'Single event', gen: genProbSingle },
    ]},
  { id: 'statistics', module: 'probability', name: 'Descriptive Statistics', desc: 'Mean, median, standard deviation', prereqs: ['basic_probability'],
    levels: [
      { name: 'Mean & median', gen: genMeanMedian },
    ]},

  // --- LINEAR ALGEBRA ---
  { id: 'vectors', module: 'linear_algebra', name: 'Vectors', desc: 'Addition, dot product, magnitude', prereqs: ['linear_eq'],
    levels: [
      { name: 'Dot product', gen: genDotProduct },
      { name: 'Magnitude', gen: genMagnitude },
    ]},
  { id: 'matrices', module: 'linear_algebra', name: 'Matrices', desc: 'Multiplication, determinant', prereqs: ['vectors'],
    levels: [
      { name: 'Determinant 2x2', gen: genDeterminant },
    ]},
  { id: 'transformations', module: 'linear_algebra', name: 'Linear Transformations', desc: 'Scaling, rotation, eigenvalues', prereqs: ['matrices'],
    levels: [
      { name: 'Scaling', gen: genScaling },
    ]},

  // --- ML MATH ---
  { id: 'gradient_descent', module: 'ml_math', name: 'Gradient Descent', desc: 'Computing gradients, update steps', prereqs: ['derivatives', 'vectors'],
    levels: [
      { name: 'Update step', gen: genGradientStep },
    ]},
  { id: 'loss_functions', module: 'ml_math', name: 'Loss Functions', desc: 'MSE, cross-entropy basics', prereqs: ['gradient_descent'],
    levels: [
      { name: 'MSE', gen: genMSE },
    ]},
  { id: 'backpropagation', module: 'ml_math', name: 'Backpropagation', desc: 'Chain rule in neural networks', prereqs: ['loss_functions'],
    levels: [
      { name: 'Chain rule', gen: genChainRule },
    ]},
];

// ============================================================
// PROBLEM GENERATORS
// ============================================================
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
function round2(n) { return Math.round(n * 100) / 100; }

// --- Arithmetic ---
function genAddSub(minA, maxA, minB, maxB) {
  const a = rand(minA, maxA), b = rand(minB, maxB);
  if (Math.random() < 0.5) return { display: `${a} + ${b}`, answer: String(a + b) };
  const big = Math.max(a, b), small = Math.min(a, b);
  return { display: `${big} - ${small}`, answer: String(big - small) };
}

function genMulDiv(minA, maxA, minB, maxB) {
  const a = rand(minA, maxA), b = rand(minB, maxB);
  if (Math.random() < 0.5) return { display: `${a} \u00D7 ${b}`, answer: String(a * b) };
  return { display: `${a * b} \u00F7 ${a}`, answer: String(b) };
}

function genFractionSimplify() {
  const g = rand(2, 6), num = rand(1, 5) * g, den = rand(2, 8) * g;
  if (num >= den) return genFractionSimplify();
  const d = gcd(num, den);
  return { display: `Simplify: ${num}/${den}`, answer: `${num/d}/${den/d}` };
}

function genFractionAddSub() {
  const den = rand(2, 10), a = rand(1, den - 1), b = rand(1, den - 1);
  if (Math.random() < 0.5) { const s = a + b, d = gcd(s, den); return { display: `${a}/${den} + ${b}/${den}`, answer: `${s/d}/${den/d}` }; }
  const big = Math.max(a, b), small = Math.min(a, b), diff = big - small;
  if (diff === 0) return genFractionAddSub();
  const d = gcd(diff, den);
  return { display: `${big}/${den} - ${small}/${den}`, answer: `${diff/d}/${den/d}` };
}

function genFractionMulDiv() {
  const n1 = rand(1, 5), d1 = rand(2, 8), n2 = rand(1, 5), d2 = rand(2, 8);
  if (Math.random() < 0.5) { const rn = n1*n2, rd = d1*d2, g = gcd(rn, rd); return { display: `${n1}/${d1} \u00D7 ${n2}/${d2}`, answer: `${rn/g}/${rd/g}` }; }
  const rn = n1*d2, rd = d1*n2; if (rd === 0) return genFractionMulDiv();
  const g = gcd(rn, rd); return { display: `${n1}/${d1} \u00F7 ${n2}/${d2}`, answer: `${rn/g}/${rd/g}` };
}

function genDecimalPlace() {
  const w = rand(1, 99), dec = rand(1, 99), val = parseFloat(`${w}.${String(dec).padStart(2,'0')}`);
  const m = [10, 100][rand(0, 1)];
  return { display: `${val} \u00D7 ${m}`, answer: String(val * m) };
}

function genDecimalAddSub() {
  const a = rand(10, 999) / 10, b = rand(10, 999) / 10;
  if (Math.random() < 0.5) return { display: `${a} + ${b}`, answer: String(round2(a + b)) };
  const big = Math.max(a, b), small = Math.min(a, b);
  return { display: `${big} - ${small}`, answer: String(round2(big - small)) };
}

function genDecimalMulDiv() {
  const a = rand(11, 99) / 10, b = rand(2, 9);
  if (Math.random() < 0.5) return { display: `${a} \u00D7 ${b}`, answer: String(round2(a * b)) };
  const prod = Math.round(a * b * 10) / 10;
  return { display: `${prod} \u00F7 ${b}`, answer: String(a) };
}

function genPercentBasic() {
  const pcts = [10, 20, 25, 50, 75], pct = pcts[rand(0, pcts.length - 1)];
  const base = rand(2, 20) * (100 / pct);
  return { display: `${pct}% of ${base}`, answer: String(base * pct / 100) };
}

function genPercentChange() {
  const pct = [10, 20, 25, 50][rand(0, 3)], base = rand(2, 20) * 10;
  if (Math.random() < 0.5) return { display: `${base} increased by ${pct}%`, answer: String(base + base * pct / 100) };
  return { display: `${base} decreased by ${pct}%`, answer: String(base - base * pct / 100) };
}

function genRatioSimplify() {
  const g = rand(2, 8), a = rand(1, 6) * g, b = rand(1, 6) * g;
  if (a === b) return genRatioSimplify();
  const d = gcd(a, b); return { display: `Simplify: ${a} : ${b}`, answer: `${a/d}:${b/d}` };
}

function genProportion() {
  const a = rand(2, 10), b = rand(2, 10), m = rand(2, 6);
  return { display: `${a}/${b} = ${a * m}/?`, answer: String(b * m) };
}

// --- Algebra ---
function genEvaluateExpr() {
  const x = rand(1, 10), a = rand(2, 9), b = rand(1, 20);
  return { display: `If x = ${x}, find ${a}x + ${b}`, answer: String(a * x + b) };
}

function genOneStepEq() {
  const x = rand(1, 15), b = rand(1, 20);
  return { display: `Solve: x + ${b} = ${x + b}`, answer: String(x) };
}

function genTwoStepEq() {
  const x = rand(1, 10), a = rand(2, 9), b = rand(1, 15);
  return { display: `Solve: ${a}x + ${b} = ${a * x + b}`, answer: String(x) };
}

function genBothSidesEq() {
  const x = rand(1, 10), a = rand(2, 6), b = rand(1, 10), c = rand(1, a - 1);
  const rhs = c * x + b + (a - c) * x;
  return { display: `Solve: ${a}x + ${b} = ${c}x + ${b + (a-c)*x}`, answer: String(x) };
}

function genPerfectSquare() {
  const x = rand(2, 15);
  return { display: `\u221A${x * x} = ?`, answer: String(x) };
}

function genQuadraticFactor() {
  const r1 = rand(1, 9), r2 = rand(1, 9);
  const b = r1 + r2, c = r1 * r2;
  // Ask for the smaller root
  return { display: `x\u00B2 - ${b}x + ${c} = 0, smaller root?`, answer: String(Math.min(r1, r2)) };
}

// --- Geometry ---
function genAngleComplement() {
  const a = rand(10, 80);
  if (Math.random() < 0.5) return { display: `Complement of ${a}\u00B0`, answer: String(90 - a) };
  return { display: `Supplement of ${a}\u00B0`, answer: String(180 - a) };
}

function genTriangleAngle() {
  const a = rand(20, 80), b = rand(20, 160 - a - 20);
  return { display: `Triangle: ${a}\u00B0, ${b}\u00B0, ?\u00B0`, answer: String(180 - a - b) };
}

function genAreaBasic() {
  const w = rand(3, 20), h = rand(3, 20);
  if (Math.random() < 0.5) return { display: `Rectangle area: ${w} \u00D7 ${h}`, answer: String(w * h) };
  return { display: `Triangle area: base=${w}, height=${h}`, answer: String(w * h / 2) };
}

function genAreaCircleVol() {
  const s = rand(2, 10);
  if (Math.random() < 0.5) return { display: `Volume of cube, side=${s}`, answer: String(s ** 3) };
  // Circle area with integer radius, answer as coefficient of pi
  return { display: `Circle area, r=${s} (give coefficient of \u03C0)`, answer: String(s * s) };
}

function genSlope() {
  const x1 = rand(0, 5), y1 = rand(0, 5), dx = rand(1, 5), m = rand(-4, 4);
  if (m === 0) return genSlope();
  const x2 = x1 + dx, y2 = y1 + m * dx;
  return { display: `Slope: (${x1},${y1}) to (${x2},${y2})`, answer: String(m) };
}

function genDistance() {
  // Use Pythagorean triples for clean answers
  const triples = [[3,4,5],[5,12,13],[6,8,10],[8,15,17]];
  const [a, b, c] = triples[rand(0, triples.length - 1)];
  const x1 = rand(0, 5), y1 = rand(0, 5);
  return { display: `Distance: (${x1},${y1}) to (${x1+a},${y1+b})`, answer: String(c) };
}

// --- Trigonometry ---
function genTrigStandard() {
  const table = [
    { fn: 'sin', angle: 0, answer: '0' }, { fn: 'sin', angle: 30, answer: '1/2' },
    { fn: 'sin', angle: 90, answer: '1' }, { fn: 'cos', angle: 0, answer: '1' },
    { fn: 'cos', angle: 60, answer: '1/2' }, { fn: 'cos', angle: 90, answer: '0' },
    { fn: 'tan', angle: 0, answer: '0' }, { fn: 'tan', angle: 45, answer: '1' },
  ];
  const pick = table[rand(0, table.length - 1)];
  return { display: `${pick.fn}(${pick.angle}\u00B0)`, answer: pick.answer };
}

function genTrigRightTriangle() {
  const triples = [[3,4,5],[5,12,13],[8,15,17]];
  const [a, b, c] = triples[rand(0, triples.length - 1)];
  // sin = opposite/hypotenuse
  return { display: `Right triangle: sides ${a},${b},${c}. sin(angle opp ${a}) = ? (as fraction)`, answer: `${a}/${c}` };
}

function genTrigIdentity() {
  // sin^2 + cos^2 = 1. Given sin, find cos^2
  const pairs = [[3,5,4],[5,13,12],[8,17,15]]; // a/c, cos = b/c
  const [a, c, b] = pairs[rand(0, pairs.length - 1)];
  return { display: `sin(x) = ${a}/${c}. Find cos\u00B2(x) (as fraction)`, answer: `${b*b}/${c*c}` };
}

// --- Calculus ---
function genLimitDirect() {
  const a = rand(2, 5), b = rand(1, 10), x = rand(1, 5);
  return { display: `lim(x\u2192${x}) ${a}x + ${b}`, answer: String(a * x + b) };
}

function genLimitPoly() {
  const a = rand(1, 3), b = rand(1, 5), x = rand(1, 4);
  return { display: `lim(x\u2192${x}) ${a}x\u00B2 + ${b}`, answer: String(a * x * x + b) };
}

function genDerivativePower() {
  const n = rand(2, 6);
  return { display: `d/dx of x${supNum(n)} at x=2`, answer: String(n * Math.pow(2, n - 1)) };
}

function genDerivativePoly() {
  const a = rand(1, 4), b = rand(1, 6), x = rand(1, 4);
  // f(x) = ax^2 + bx, f'(x) = 2ax + b
  return { display: `f(x) = ${a}x\u00B2 + ${b}x. f'(${x}) = ?`, answer: String(2 * a * x + b) };
}

function genIntegralPower() {
  const n = rand(1, 4), a = rand(1, 5);
  // integral of a*x^n from 0 to 2
  const val = a * Math.pow(2, n + 1) / (n + 1);
  if (!Number.isInteger(val)) return genIntegralPower();
  return { display: `\u222B ${a}x${supNum(n)} dx from 0 to 2`, answer: String(val) };
}

function genIntegralDefinite() {
  const a = rand(1, 3), upper = rand(2, 4);
  // integral of a*x from 0 to upper = a*upper^2/2
  const val = a * upper * upper / 2;
  if (!Number.isInteger(val)) return genIntegralDefinite();
  return { display: `\u222B ${a}x dx from 0 to ${upper}`, answer: String(val) };
}

function supNum(n) {
  const sups = { 2: '\u00B2', 3: '\u00B3', 4: '\u2074', 5: '\u2075', 6: '\u2076' };
  return sups[n] || `^${n}`;
}

// --- Probability & Statistics ---
function genFactorial() {
  const n = rand(3, 7);
  let f = 1; for (let i = 2; i <= n; i++) f *= i;
  return { display: `${n}! = ?`, answer: String(f) };
}

function genCombination() {
  const n = rand(4, 8), r = rand(2, Math.min(4, n - 1));
  let num = 1, den = 1;
  for (let i = 0; i < r; i++) { num *= (n - i); den *= (i + 1); }
  return { display: `C(${n},${r}) = ?`, answer: String(num / den) };
}

function genProbSingle() {
  const good = rand(1, 8), total = good + rand(1, 12);
  const g = gcd(good, total);
  return { display: `Bag: ${good} red, ${total - good} blue. P(red)?`, answer: `${good/g}/${total/g}` };
}

function genMeanMedian() {
  const nums = Array.from({ length: 5 }, () => rand(1, 20));
  nums.sort((a, b) => a - b);
  if (Math.random() < 0.5) {
    const mean = nums.reduce((s, n) => s + n, 0) / nums.length;
    if (!Number.isInteger(mean)) return genMeanMedian();
    return { display: `Mean of: ${nums.join(', ')}`, answer: String(mean) };
  }
  return { display: `Median of: ${nums.join(', ')}`, answer: String(nums[2]) };
}

// --- Linear Algebra ---
function genDotProduct() {
  const a1 = rand(1, 6), a2 = rand(1, 6), b1 = rand(1, 6), b2 = rand(1, 6);
  return { display: `(${a1},${a2}) \u00B7 (${b1},${b2})`, answer: String(a1*b1 + a2*b2) };
}

function genMagnitude() {
  const triples = [[3,4,5],[6,8,10],[5,12,13]];
  const [a, b, c] = triples[rand(0, triples.length - 1)];
  return { display: `|(${a},${b})| = ?`, answer: String(c) };
}

function genDeterminant() {
  const a = rand(1, 6), b = rand(1, 6), c = rand(1, 6), d = rand(1, 6);
  return { display: `det |${a} ${b}; ${c} ${d}|`, answer: String(a*d - b*c) };
}

function genScaling() {
  const x = rand(1, 8), y = rand(1, 8), k = rand(2, 5);
  return { display: `Scale (${x},${y}) by ${k}. Sum of coordinates?`, answer: String(k*x + k*y) };
}

// --- ML Math ---
function genGradientStep() {
  const x = rand(1, 5), lr = [0.1, 0.5, 0.01][rand(0, 2)];
  // f(x) = x^2, f'(x) = 2x
  const grad = 2 * x;
  const newX = round2(x - lr * grad);
  return { display: `f(x)=x\u00B2, x=${x}, lr=${lr}. New x?`, answer: String(newX) };
}

function genMSE() {
  const a1 = rand(1, 10), a2 = rand(1, 10), p1 = a1 + rand(-3, 3), p2 = a2 + rand(-3, 3);
  const mse = round2(((p1-a1)**2 + (p2-a2)**2) / 2);
  return { display: `MSE: pred=[${p1},${p2}], actual=[${a1},${a2}]`, answer: String(mse) };
}

function genChainRule() {
  const a = rand(2, 5), n = rand(2, 4), x = rand(1, 3);
  // f(g(x)) where f(u) = u^n, g(x) = ax. f'(g(x)) * g'(x) = n*(ax)^(n-1) * a
  const result = n * Math.pow(a * x, n - 1) * a;
  return { display: `d/dx (${a}x)${supNum(n)} at x=${x}`, answer: String(result) };
}

// ============================================================
// LESSONS — Interactive content per topic
// ============================================================
const LESSONS = {
  add_sub: [
    { type: 'explain', title: 'What is addition?', content: 'Addition combines two groups into one. If you have 3 apples and get 4 more, you have 7 total.', visual: '  *** + **** = *******\n   3  +  4   =   7' },
    { type: 'example', title: 'Carrying (regrouping)', content: 'When digits add to 10 or more, carry to the next column.', visual: '   47\n + 38\n ----\n   85\n\n 7+8=15 \u2192 write 5, carry 1\n 4+3+1=8' },
    { type: 'try', prompt: 'Solve: 56 + 27', answer: '83', hint: '6 + 7 = 13. Write 3, carry 1. Then 5 + 2 + 1 = 8.', explanation: '6+7=13 (write 3, carry 1). 5+2+1=8. Answer: 83.' },
    { type: 'explain', title: 'Subtraction with borrowing', content: "When the top digit is smaller, borrow from the next column.", visual: '   52\n - 38\n ----\n   14\n\n 2<8, borrow: 12-8=4\n 4-3=1' },
    { type: 'try', prompt: 'Solve: 73 - 45', answer: '28', hint: '3 < 5, borrow: 13 - 5 = 8. Then 6 - 4 = 2.', explanation: 'Borrow: 13 - 5 = 8. 6 - 4 = 2. Answer: 28.' },
    { type: 'practice', count: 3, gen: () => genAddSub(10, 99, 10, 99) }
  ],
  mul_div: [
    { type: 'explain', title: 'Multiplication = repeated addition', content: '4 \u00D7 3 means "four groups of three." Also: area of a 4-by-3 rectangle.', visual: '  ***    4 \u00D7 3 = 12\n  ***\n  ***\n  ***' },
    { type: 'try', prompt: 'Solve: 7 \u00D7 8', answer: '56', hint: '7 \u00D7 8 = 7 \u00D7 (10 - 2) = 70 - 14.', explanation: '7 \u00D7 8 = 56.' },
    { type: 'explain', title: 'Division reverses multiplication', content: '56 \u00F7 8 asks: "8 \u00D7 ? = 56."', visual: '  56 \u00F7 8 = ?\n  Think: 8 \u00D7 ? = 56\n  8 \u00D7 7 = 56\n  So 56 \u00F7 8 = 7' },
    { type: 'try', prompt: 'Solve: 72 \u00F7 9', answer: '8', hint: 'Think: 9 \u00D7 ? = 72.', explanation: '9 \u00D7 8 = 72, so 72 \u00F7 9 = 8.' },
    { type: 'practice', count: 3, gen: () => genMulDiv(2, 12, 2, 12) }
  ],
  fractions: [
    { type: 'explain', title: 'What is a fraction?', content: 'Top number (numerator) = parts you have. Bottom number (denominator) = total equal parts.', visual: '  Numerator    \u2192 3  (parts you have)\n  \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\n  Denominator  \u2192 4  (total parts)\n\n  [###.]  = 3/4 filled' },
    { type: 'try', prompt: 'A pizza has 8 slices. You eat 3. What fraction? (num/den)', answer: '3/8', hint: 'Numerator = slices eaten. Denominator = total slices.', explanation: '3 out of 8 = 3/8.' },
    { type: 'explain', title: 'Simplifying fractions', content: 'Find the GCD of numerator and denominator. Divide both by it.', visual: '  12/18\n  GCD(12,18) = 6\n  12/6 = 2\n  18/6 = 3\n  Answer: 2/3' },
    { type: 'try', prompt: 'Simplify: 8/12', answer: '2/3', hint: 'GCD of 8 and 12 is 4.', explanation: '8/4 = 2, 12/4 = 3. So 8/12 = 2/3.' },
    { type: 'explain', title: 'Adding fractions (same denominator)', content: 'Add numerators, keep the denominator.', visual: '  2/7 + 3/7 = 5/7' },
    { type: 'try', prompt: 'Solve: 3/10 + 4/10', answer: '7/10', hint: 'Same denominator: add numerators.', explanation: '3 + 4 = 7. Answer: 7/10.' },
    { type: 'practice', count: 3, gen: genFractionSimplify }
  ],
  decimals: [
    { type: 'explain', title: 'Decimal place value', content: 'Each place after the decimal is a power of 10.', visual: '  3 . 4  5\n  |   |  |\n  |   |  hundredths\n  |   tenths\n  ones' },
    { type: 'try', prompt: 'Solve: 2.5 \u00D7 10', answer: '25', hint: 'Multiplying by 10 moves the decimal one place right.', explanation: '2.5 \u00D7 10 = 25.' },
    { type: 'try', prompt: 'Solve: 4.3 + 2.85', answer: '7.15', hint: 'Line up decimals: 4.30 + 2.85.', explanation: '4.30 + 2.85 = 7.15.' },
    { type: 'practice', count: 3, gen: genDecimalAddSub }
  ],
  percentages: [
    { type: 'explain', title: 'What is a percentage?', content: '"Percent" = "per hundred." 25% = 25/100 = 0.25 = 1/4.', visual: '  25% = 25/100 = 0.25 = 1/4' },
    { type: 'try', prompt: '25% of 80', answer: '20', hint: '25% = 1/4. So 80/4 = ?', explanation: '80/4 = 20.' },
    { type: 'try', prompt: '80 increased by 25%', answer: '100', hint: '25% of 80 = 20. Add to 80.', explanation: '80 + 20 = 100.' },
    { type: 'practice', count: 3, gen: genPercentBasic }
  ],
  ratios: [
    { type: 'explain', title: 'What is a ratio?', content: 'A ratio compares two quantities. "3 to 5" = 3:5.', visual: '  3 : 5\n  For every 3 red, there are 5 blue' },
    { type: 'try', prompt: 'Simplify: 15 : 10 (as a:b)', answer: '3:2', hint: 'GCD of 15 and 10 is 5.', explanation: '15/5 : 10/5 = 3:2.' },
    { type: 'try', prompt: '4/6 = 12/? (number only)', answer: '18', hint: '4 \u00D7 ? = 6 \u00D7 12.', explanation: '? = 72/4 = 18.' },
    { type: 'practice', count: 3, gen: genRatioSimplify }
  ],
  variables: [
    { type: 'explain', title: 'Variables represent unknown values', content: 'A variable (usually x) stands for a number we want to find.', visual: '  If x = 3:\n  2x + 5 = 2(3) + 5 = 11' },
    { type: 'try', prompt: 'If x = 4, find 3x + 7', answer: '19', hint: '3 \u00D7 4 + 7.', explanation: '3(4) + 7 = 12 + 7 = 19.' },
    { type: 'try', prompt: 'Solve: x + 9 = 15', answer: '6', hint: 'Subtract 9 from both sides.', explanation: 'x = 15 - 9 = 6.' },
    { type: 'practice', count: 3, gen: genEvaluateExpr }
  ],
  linear_eq: [
    { type: 'explain', title: 'Two-step equations', content: 'Undo operations in reverse order: subtract first, then divide.', visual: '  3x + 5 = 20\n  3x = 15  (subtract 5)\n  x = 5    (divide by 3)' },
    { type: 'try', prompt: 'Solve: 4x + 3 = 19', answer: '4', hint: 'Subtract 3, then divide by 4.', explanation: '4x = 16, x = 4.' },
    { type: 'practice', count: 3, gen: genTwoStepEq }
  ],
  quadratics: [
    { type: 'explain', title: 'Quadratic equations', content: 'A quadratic has x\u00B2. To solve, factor or use the formula.', visual: '  x\u00B2 - 7x + 12 = 0\n  (x - 3)(x - 4) = 0\n  x = 3 or x = 4' },
    { type: 'try', prompt: '\u221A64 = ?', answer: '8', hint: 'What number times itself is 64?', explanation: '8 \u00D7 8 = 64.' },
    { type: 'try', prompt: 'x\u00B2 - 5x + 6 = 0, smaller root?', answer: '2', hint: 'Find two numbers that multiply to 6 and add to 5.', explanation: '(x-2)(x-3)=0. Roots: 2 and 3. Smaller: 2.' },
    { type: 'practice', count: 3, gen: genPerfectSquare }
  ],
  angles: [
    { type: 'explain', title: 'Angle relationships', content: 'Complementary angles sum to 90\u00B0. Supplementary angles sum to 180\u00B0. Triangle angles sum to 180\u00B0.', visual: '  Complement: a + b = 90\u00B0\n  Supplement: a + b = 180\u00B0\n  Triangle:   a + b + c = 180\u00B0' },
    { type: 'try', prompt: 'Complement of 35\u00B0', answer: '55', hint: '90 - 35 = ?', explanation: '90 - 35 = 55.' },
    { type: 'try', prompt: 'Triangle: 50\u00B0, 60\u00B0, ?\u00B0', answer: '70', hint: '180 - 50 - 60 = ?', explanation: '180 - 110 = 70.' },
    { type: 'practice', count: 3, gen: genTriangleAngle }
  ],
  area_volume: [
    { type: 'explain', title: 'Area formulas', content: 'Rectangle: length \u00D7 width. Triangle: base \u00D7 height / 2.', visual: '  Rectangle: A = l \u00D7 w\n  Triangle:  A = b \u00D7 h / 2\n  Circle:    A = \u03C0r\u00B2\n  Cube vol:  V = s\u00B3' },
    { type: 'try', prompt: 'Area of rectangle: 8 \u00D7 5', answer: '40', hint: 'Multiply length by width.', explanation: '8 \u00D7 5 = 40.' },
    { type: 'try', prompt: 'Volume of cube, side=4', answer: '64', hint: '4\u00B3 = 4 \u00D7 4 \u00D7 4.', explanation: '4 \u00D7 4 \u00D7 4 = 64.' },
    { type: 'practice', count: 3, gen: genAreaBasic }
  ],
  coord_geometry: [
    { type: 'explain', title: 'Slope', content: 'Slope = rise/run = (y2-y1)/(x2-x1). Measures steepness.', visual: '  Slope = (y2 - y1) / (x2 - x1)\n\n  (1,2) to (4,8):\n  Slope = (8-2)/(4-1) = 6/3 = 2' },
    { type: 'try', prompt: 'Slope: (0,0) to (3,9)', answer: '3', hint: '(9-0)/(3-0) = ?', explanation: '9/3 = 3.' },
    { type: 'practice', count: 3, gen: genSlope }
  ],
  trig_basics: [
    { type: 'explain', title: 'Standard trig values', content: 'sin, cos, tan for key angles: 0\u00B0, 30\u00B0, 45\u00B0, 60\u00B0, 90\u00B0.', visual: '  sin(0\u00B0)=0  sin(30\u00B0)=1/2  sin(90\u00B0)=1\n  cos(0\u00B0)=1  cos(60\u00B0)=1/2  cos(90\u00B0)=0\n  tan(45\u00B0)=1' },
    { type: 'try', prompt: 'sin(30\u00B0) = ?', answer: '1/2', hint: 'This is one of the standard values.', explanation: 'sin(30\u00B0) = 1/2.' },
    { type: 'practice', count: 3, gen: genTrigStandard }
  ],
  trig_identities: [
    { type: 'explain', title: 'Pythagorean identity', content: 'sin\u00B2(x) + cos\u00B2(x) = 1. Always. For any angle.', visual: '  sin\u00B2(x) + cos\u00B2(x) = 1\n\n  If sin(x) = 3/5:\n  cos\u00B2(x) = 1 - 9/25 = 16/25\n  cos(x) = 4/5' },
    { type: 'try', prompt: 'sin(x) = 3/5. Find cos\u00B2(x) (fraction)', answer: '16/25', hint: 'cos\u00B2 = 1 - sin\u00B2 = 1 - 9/25.', explanation: '1 - 9/25 = 16/25.' },
    { type: 'practice', count: 3, gen: genTrigIdentity }
  ],
  limits: [
    { type: 'explain', title: 'What is a limit?', content: 'A limit describes what value a function approaches as x gets close to some number.', visual: '  lim(x\u21922) 3x + 1\n  = 3(2) + 1 = 7\n\n  For polynomials: just substitute!' },
    { type: 'try', prompt: 'lim(x\u21923) 2x + 5', answer: '11', hint: 'Substitute x = 3.', explanation: '2(3) + 5 = 11.' },
    { type: 'practice', count: 3, gen: genLimitDirect }
  ],
  derivatives: [
    { type: 'explain', title: 'Power rule', content: 'The derivative of x\u207F is n\u00B7x\u207F\u207B\u00B9. It measures rate of change.', visual: '  d/dx of x\u00B2 = 2x\n  d/dx of x\u00B3 = 3x\u00B2\n  d/dx of 5x\u00B3 = 15x\u00B2' },
    { type: 'try', prompt: 'd/dx of x\u00B3 at x=2', answer: '12', hint: 'Derivative = 3x\u00B2. At x=2: 3(4).', explanation: '3 \u00D7 4 = 12.' },
    { type: 'practice', count: 3, gen: genDerivativePower }
  ],
  integrals: [
    { type: 'explain', title: 'Integration reverses differentiation', content: '\u222B x\u207F dx = x\u207F\u207A\u00B9/(n+1). Definite integrals compute area under a curve.', visual: '  \u222B x\u00B2 dx = x\u00B3/3\n  \u222B 2x dx from 0 to 3 = [x\u00B2]\u2080\u00B3 = 9 - 0 = 9' },
    { type: 'try', prompt: '\u222B 2x dx from 0 to 3', answer: '9', hint: 'Antiderivative of 2x is x\u00B2. Evaluate at 3 minus at 0.', explanation: '3\u00B2 - 0\u00B2 = 9.' },
    { type: 'practice', count: 3, gen: genIntegralDefinite }
  ],
  combinatorics: [
    { type: 'explain', title: 'Factorials and combinations', content: 'n! = n \u00D7 (n-1) \u00D7 ... \u00D7 1. C(n,r) = n! / (r! \u00D7 (n-r)!).', visual: '  5! = 5\u00D74\u00D73\u00D72\u00D71 = 120\n  C(5,2) = 5!/(2!\u00D73!) = 10' },
    { type: 'try', prompt: '4! = ?', answer: '24', hint: '4 \u00D7 3 \u00D7 2 \u00D7 1.', explanation: '4\u00D73\u00D72\u00D71 = 24.' },
    { type: 'try', prompt: 'C(6,2) = ?', answer: '15', hint: '6!/(2!\u00D74!) = (6\u00D75)/(2\u00D71).', explanation: '30/2 = 15.' },
    { type: 'practice', count: 3, gen: genCombination }
  ],
  basic_probability: [
    { type: 'explain', title: 'Probability basics', content: 'P(event) = favorable outcomes / total outcomes. Always between 0 and 1.', visual: '  Fair die: P(rolling 6) = 1/6\n  Coin: P(heads) = 1/2' },
    { type: 'try', prompt: 'Bag: 3 red, 7 blue. P(red)? (fraction)', answer: '3/10', hint: '3 favorable out of 10 total.', explanation: '3/(3+7) = 3/10.' },
    { type: 'practice', count: 3, gen: genProbSingle }
  ],
  statistics: [
    { type: 'explain', title: 'Mean and median', content: 'Mean = sum / count. Median = middle value (sorted).', visual: '  Data: 3, 5, 7, 9, 11\n  Mean = 35/5 = 7\n  Median = 7 (middle)' },
    { type: 'try', prompt: 'Mean of: 4, 6, 8, 10, 12', answer: '8', hint: 'Sum = 40. Count = 5.', explanation: '40/5 = 8.' },
    { type: 'practice', count: 3, gen: genMeanMedian }
  ],
  vectors: [
    { type: 'explain', title: 'Vectors and dot product', content: 'A vector has direction and magnitude. Dot product: (a,b)\u00B7(c,d) = ac + bd.', visual: '  (2,3) \u00B7 (4,1) = 2\u00D74 + 3\u00D71 = 11\n  |(3,4)| = \u221A(9+16) = 5' },
    { type: 'try', prompt: '(3,2) \u00B7 (1,5)', answer: '13', hint: '3\u00D71 + 2\u00D75.', explanation: '3 + 10 = 13.' },
    { type: 'practice', count: 3, gen: genDotProduct }
  ],
  matrices: [
    { type: 'explain', title: '2\u00D72 determinant', content: 'det |a b; c d| = ad - bc. The determinant tells if a matrix is invertible.', visual: '  |3 1|\n  |2 5|\n  det = 3\u00D75 - 1\u00D72 = 13' },
    { type: 'try', prompt: 'det |4 2; 1 3|', answer: '10', hint: '4\u00D73 - 2\u00D71.', explanation: '12 - 2 = 10.' },
    { type: 'practice', count: 3, gen: genDeterminant }
  ],
  transformations: [
    { type: 'explain', title: 'Scaling vectors', content: 'Scaling multiplies each component by a constant k.', visual: '  k=3, (2,4) \u2192 (6,12)' },
    { type: 'try', prompt: 'Scale (3,5) by 4. Sum of coordinates?', answer: '32', hint: '(12,20). Sum = 12+20.', explanation: '12 + 20 = 32.' },
    { type: 'practice', count: 3, gen: genScaling }
  ],
  gradient_descent: [
    { type: 'explain', title: 'Gradient descent update', content: 'New x = old x - learning_rate \u00D7 gradient. This moves x toward the minimum.', visual: '  f(x) = x\u00B2\n  f\'(x) = 2x (gradient)\n  x=3, lr=0.1:\n  new x = 3 - 0.1\u00D76 = 2.4' },
    { type: 'try', prompt: 'f(x)=x\u00B2, x=5, lr=0.1. New x?', answer: '4', hint: 'Gradient = 2\u00D75 = 10. New x = 5 - 0.1\u00D710.', explanation: '5 - 1 = 4.' },
    { type: 'practice', count: 3, gen: genGradientStep }
  ],
  loss_functions: [
    { type: 'explain', title: 'Mean Squared Error', content: 'MSE = average of (predicted - actual)\u00B2. Lower = better predictions.', visual: '  pred = [3, 5]\n  actual = [2, 7]\n  MSE = ((3-2)\u00B2 + (5-7)\u00B2) / 2\n      = (1 + 4) / 2 = 2.5' },
    { type: 'try', prompt: 'MSE: pred=[4,6], actual=[4,8]', answer: '2', hint: '((4-4)\u00B2 + (6-8)\u00B2) / 2 = (0 + 4) / 2.', explanation: '(0 + 4) / 2 = 2.' },
    { type: 'practice', count: 3, gen: genMSE }
  ],
  backpropagation: [
    { type: 'explain', title: 'Chain rule for neural networks', content: 'd/dx f(g(x)) = f\'(g(x)) \u00D7 g\'(x). This is how gradients flow backward through layers.', visual: '  f(u) = u\u00B3, g(x) = 2x\n  d/dx f(g(x)) at x=1:\n  f\'(u) = 3u\u00B2, g\'(x) = 2\n  = 3(2)\u00B2 \u00D7 2 = 24' },
    { type: 'try', prompt: 'd/dx (3x)\u00B2 at x=2', answer: '36', hint: 'Chain rule: 2(3x) \u00D7 3 = 6(3x). At x=2: 6\u00D76.', explanation: '2\u00D76\u00D73 = 36.' },
    { type: 'practice', count: 3, gen: genChainRule }
  ],
};

// ============================================================
// DIAGNOSTIC — 2 questions per arithmetic topic
// ============================================================
function generateDiagnostic() {
  const arith = TOPICS.filter(t => t.module === 'arithmetic');
  const qs = [];
  arith.forEach(t => {
    qs.push({ topic: t.id, difficulty: 'easy', ...t.levels[0].gen() });
    if (t.levels.length > 1) qs.push({ topic: t.id, difficulty: 'hard', ...t.levels[t.levels.length - 1].gen() });
    else qs.push({ topic: t.id, difficulty: 'hard', ...t.levels[0].gen() });
  });
  return qs;
}

// ============================================================
// STATE — localStorage profiles and progress
// ============================================================
function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { profiles: {}, activeProfile: null }; }
  catch { return { profiles: {}, activeProfile: null }; }
}
function saveState(s) { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }
function getProfile() { const s = loadState(); return s.activeProfile && s.profiles[s.activeProfile] ? s.profiles[s.activeProfile] : null; }
function updateProfile(fn) { const s = loadState(); if (!s.activeProfile) return; fn(s.profiles[s.activeProfile]); saveState(s); }

function createProfile(name) {
  const s = loadState(), id = name.toLowerCase().replace(/\s+/g, '_');
  s.profiles[id] = { name, created: new Date().toISOString(), topics: {}, drillHistory: [], diagnosticResults: null };
  s.activeProfile = id; saveState(s);
}

function switchProfile(id) { const s = loadState(); s.activeProfile = id; saveState(s); }

function getTopicStatus(tid) {
  const p = getProfile();
  return (p && p.topics[tid]) ? (p.topics[tid].status || MASTERY_LEVELS.NOT_STARTED) : MASTERY_LEVELS.NOT_STARTED;
}

function getTopicProgress(tid) {
  const s = getTopicStatus(tid);
  if (s === MASTERY_LEVELS.MASTERED) return 100;
  if (s === MASTERY_LEVELS.DRILLING) return 66;
  if (s === MASTERY_LEVELS.LEARNING) return 33;
  return 0;
}

// ============================================================
// ROUTER
// ============================================================
let currentScreen = 'profile';
let screenParams = {};
let collapsedModules = {};

function navigate(screen, params = {}) {
  currentScreen = screen;
  screenParams = params;
  render();
}

// ============================================================
// UI — Rendering
// ============================================================
const app = document.getElementById('app');

function render() {
  if (!getProfile() && currentScreen !== 'profile') currentScreen = 'profile';
  switch (currentScreen) {
    case 'profile': renderProfileScreen(); break;
    case 'dashboard': renderDashboard(); break;
    case 'diagnose': renderDiagnostic(); break;
    case 'learn': renderLearn(); break;
    case 'drill': renderDrill(); break;
    case 'drill_results': renderDrillResults(); break;
    case 'diagnostic_results': renderDiagnosticResults(); break;
    default: renderDashboard();
  }
}

function renderHeader(title) {
  const p = getProfile();
  return `<div class="header">
    <h1>${title || 'Math Frontier'}</h1>
    ${p ? `<button class="header-profile" onclick="navigate(currentScreen==='profile'?'dashboard':'profile')">${p.name}</button>` : ''}
  </div>`;
}

// ============================================================
// PROFILE SCREEN
// ============================================================
function renderProfileScreen() {
  const state = loadState();
  const profiles = Object.entries(state.profiles);
  app.innerHTML = `<div class="screen-enter">
    ${renderHeader('Math Frontier')}
    <div class="card">
      <h2>Choose Profile</h2>
      <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:16px;">Each profile tracks progress independently.</p>
      ${profiles.map(([id, p]) => {
        const mastered = Object.values(p.topics).filter(t => t.status === MASTERY_LEVELS.MASTERED).length;
        return `<div class="profile-card" onclick="switchProfile('${id}');navigate('dashboard')">
          <div class="profile-avatar">${p.name.charAt(0).toUpperCase()}</div>
          <div class="profile-meta">
            <div class="profile-name">${p.name}</div>
            <div class="profile-stats">${Object.keys(p.topics).length} started, ${mastered} mastered</div>
          </div></div>`;
      }).join('')}
    </div>
    <div class="card">
      <h2>New Profile</h2>
      <div class="input-group">
        <label for="new-profile-name">Name</label>
        <input type="text" id="new-profile-name" placeholder="e.g. Nestor, Cali, Zoey" onkeydown="if(event.key==='Enter')createNewProfile()">
      </div>
      <button class="btn btn-primary" onclick="createNewProfile()">Create Profile</button>
    </div></div>`;
}

function createNewProfile() {
  const input = document.getElementById('new-profile-name');
  const name = input.value.trim();
  if (!name) return;
  createProfile(name);
  navigate('dashboard');
}

// ============================================================
// DASHBOARD — Full skill tree
// ============================================================
function renderDashboard() {
  const profile = getProfile();
  if (!profile) return navigate('profile');

  const total = TOPICS.length;
  const mastered = TOPICS.filter(t => getTopicStatus(t.id) === MASTERY_LEVELS.MASTERED).length;
  const inProgress = TOPICS.filter(t => { const s = getTopicStatus(t.id); return s === MASTERY_LEVELS.LEARNING || s === MASTERY_LEVELS.DRILLING; }).length;
  const pct = Math.round((mastered / total) * 100);

  // Find frontier: topics whose prereqs are all at least LEARNING but topic itself is not MASTERED
  const frontier = TOPICS.filter(t => {
    const s = getTopicStatus(t.id);
    if (s === MASTERY_LEVELS.MASTERED) return false;
    return t.prereqs.every(p => getTopicStatus(p) !== MASTERY_LEVELS.NOT_STARTED);
  }).slice(0, 3);

  let html = `<div class="screen-enter">
    ${renderHeader()}

    <div class="overall-progress">
      <h2>Progress: Basics to ML</h2>
      <div class="overall-value">${mastered} / ${total}</div>
      <div class="overall-label">${pct}% mastered &middot; ${inProgress} in progress</div>
      <div class="overall-bar"><div class="overall-bar-fill" style="width:${pct}%"></div></div>
      <div class="overall-stages">
        ${MODULES.map(m => `<span>${m.name.split(' ')[0]}</span>`).join('')}
      </div>
    </div>`;

  // Frontier recommendation
  if (frontier.length > 0 && mastered < total) {
    html += `<div class="card">
      <h2>Your Frontier</h2>
      <p style="color:var(--text-secondary);font-size:0.85rem;margin-bottom:10px;">
        Where you'll get the most learning per minute right now.
      </p>
      <div class="btn-group">
        ${frontier.map(t => `<button class="btn btn-primary btn-small" onclick="navigate('learn',{topicId:'${t.id}'})">${t.name}</button>`).join('')}
      </div>
    </div>`;
  }

  // Legend
  html += `<div class="legend">
    <span class="legend-item"><span class="legend-dot status-not-started"></span> Not started</span>
    <span class="legend-item"><span class="legend-dot status-learning"></span> Learning</span>
    <span class="legend-item"><span class="legend-dot status-drilling"></span> Drilling</span>
    <span class="legend-item"><span class="legend-dot status-mastered"></span> Mastered</span>
  </div>`;

  // Skill tree by module
  MODULES.forEach((mod, mi) => {
    const modTopics = TOPICS.filter(t => t.module === mod.id);
    const modMastered = modTopics.filter(t => getTopicStatus(t.id) === MASTERY_LEVELS.MASTERED).length;
    const modPct = Math.round((modMastered / modTopics.length) * 100);
    const isCollapsed = collapsedModules[mod.id];

    // Connector between modules
    if (mi > 0) {
      html += `<div class="module-connector"></div>
        <div class="module-connector-arrow">\u25BC</div>`;
    }

    html += `<div class="module-section">
      <div class="module-header ${isCollapsed ? 'collapsed' : ''}" style="background:${mod.color}" onclick="toggleModule('${mod.id}')">
        <span class="module-name">${mod.name}</span>
        <span class="module-progress">
          <span>${modMastered}/${modTopics.length}</span>
          <span class="module-bar"><span class="module-bar-fill" style="width:${modPct}%"></span></span>
          <span>${isCollapsed ? '\u25B6' : '\u25BC'}</span>
        </span>
      </div>
      <div class="module-topics ${isCollapsed ? 'hidden' : ''}">`;

    modTopics.forEach(t => {
      const status = getTopicStatus(t.id);
      const progress = getTopicProgress(t.id);
      const prereqsMet = t.prereqs.every(p => getTopicStatus(p) !== MASTERY_LEVELS.NOT_STARTED);
      const locked = t.prereqs.length > 0 && !prereqsMet;
      const statusClass = `status-${status.replace('_', '-')}`;
      const progressColor = status === MASTERY_LEVELS.MASTERED ? 'var(--success)' :
        status === MASTERY_LEVELS.DRILLING ? 'var(--warning)' :
        status === MASTERY_LEVELS.LEARNING ? 'var(--accent)' : 'transparent';

      html += `<div class="topic-row ${locked ? 'locked' : ''}">
        <div class="topic-status ${statusClass}"></div>
        <div class="topic-info">
          <div class="topic-name">${t.name}</div>
          <div class="topic-desc">${locked ? 'Requires: ' + t.prereqs.map(p => TOPICS.find(x => x.id === p).name).join(', ') : t.desc}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${progress}%;background:${progressColor}"></div></div>
        </div>
        <div class="topic-actions">
          ${!locked ? `
            <button class="btn btn-primary btn-small" onclick="navigate('learn',{topicId:'${t.id}'})">Learn</button>
            <button class="btn btn-secondary btn-small" onclick="navigate('drill',{topicId:'${t.id}'})">Drill</button>
          ` : ''}
        </div>
      </div>`;
    });

    html += `</div></div>`;
  });

  // Diagnostic button
  html += `<div style="text-align:center;margin:16px 0">
    <button class="btn btn-secondary" onclick="startDiagnostic()">
      ${profile.diagnosticResults ? 'Re-run Arithmetic Diagnostic' : 'Run Arithmetic Diagnostic'}
    </button>
  </div>`;

  html += `</div>`;
  app.innerHTML = html;
}

function toggleModule(modId) {
  collapsedModules[modId] = !collapsedModules[modId];
  render();
}

// ============================================================
// DIAGNOSTIC ENGINE
// ============================================================
let diagQuestions = [], diagIndex = 0, diagAnswers = [];

function startDiagnostic() {
  diagQuestions = generateDiagnostic();
  diagIndex = 0; diagAnswers = [];
  navigate('diagnose');
}

function renderDiagnostic() {
  if (diagIndex >= diagQuestions.length) { finishDiagnostic(); return; }
  const q = diagQuestions[diagIndex];
  const topicName = TOPICS.find(t => t.id === q.topic).name;
  app.innerHTML = `<div class="screen-enter">
    ${renderHeader('Diagnostic')}
    <div class="timer-bar">
      <span>Question ${diagIndex + 1} of ${diagQuestions.length}</span>
      <span style="font-size:0.8rem;color:var(--text-secondary)">${topicName}</span>
    </div>
    <div class="card">
      <div class="problem-display">${q.display}</div>
      <div style="display:flex;justify-content:center;gap:8px;align-items:center">
        <input type="text" class="answer-input" id="diag-answer" placeholder="?" onkeydown="if(event.key==='Enter')submitDiagAnswer()" autofocus>
        <button class="btn btn-primary" onclick="submitDiagAnswer()">Next</button>
      </div>
      <p style="text-align:center;margin-top:12px;font-size:0.8rem;color:var(--text-secondary)">
        Fractions: num/den. Ratios: a:b.
      </p>
    </div></div>`;
  setTimeout(() => document.getElementById('diag-answer')?.focus(), 50);
}

function submitDiagAnswer() {
  const input = document.getElementById('diag-answer'); if (!input) return;
  const q = diagQuestions[diagIndex];
  diagAnswers.push({ topic: q.topic, difficulty: q.difficulty, correct: norm(input.value) === norm(q.answer), given: input.value.trim(), expected: q.answer });
  diagIndex++; renderDiagnostic();
}

function norm(s) { return (s || '').replace(/\s+/g, '').toLowerCase(); }

function finishDiagnostic() {
  const results = {};
  TOPICS.filter(t => t.module === 'arithmetic').forEach(t => { results[t.id] = { easy: null, hard: null }; });
  diagAnswers.forEach(a => { results[a.topic][a.difficulty] = a.correct; });
  const topicResults = {};
  Object.entries(results).forEach(([tid, r]) => {
    topicResults[tid] = r.easy && r.hard ? 'strong' : r.easy ? 'developing' : 'needs_work';
  });
  updateProfile(p => {
    p.diagnosticResults = { date: new Date().toISOString(), answers: diagAnswers, results: topicResults };
    Object.entries(topicResults).forEach(([tid, level]) => {
      if (!p.topics[tid]) p.topics[tid] = {};
      p.topics[tid].status = level === 'strong' ? MASTERY_LEVELS.DRILLING : level === 'developing' ? MASTERY_LEVELS.LEARNING : MASTERY_LEVELS.NOT_STARTED;
    });
  });
  screenParams = { topicResults, answers: diagAnswers };
  currentScreen = 'diagnostic_results'; render();
}

function renderDiagnosticResults() {
  const { topicResults, answers } = screenParams;
  const arith = TOPICS.filter(t => t.module === 'arithmetic');
  app.innerHTML = `<div class="screen-enter">
    ${renderHeader('Diagnostic Results')}
    <div class="card">
      <h2>Your Knowledge Map</h2>
      ${arith.map(t => `<div class="result-row">
        <span class="result-topic">${t.name}</span>
        <span class="result-level level-${topicResults[t.id] === 'strong' ? 'strong' : topicResults[t.id] === 'developing' ? 'developing' : 'needs-work'}">
          ${topicResults[t.id] === 'strong' ? 'Strong' : topicResults[t.id] === 'developing' ? 'Developing' : 'Needs Work'}
        </span></div>`).join('')}
    </div>
    <div class="card">
      <h2>Answers</h2>
      <table class="results-table"><thead><tr><th>Problem</th><th>You</th><th>Answer</th><th></th></tr></thead><tbody>
      ${answers.map(a => `<tr>
        <td style="font-family:var(--mono)">${a.expected}</td>
        <td style="font-family:var(--mono)">${a.given || '\u2014'}</td>
        <td style="font-family:var(--mono)">${a.expected}</td>
        <td class="${a.correct ? 'correct' : 'wrong'}">${a.correct ? 'O' : 'X'}</td>
      </tr>`).join('')}
      </tbody></table>
    </div>
    <button class="btn btn-primary" onclick="navigate('dashboard')" style="margin-top:8px">Back to Dashboard</button>
  </div>`;
}

// ============================================================
// LEARN ENGINE
// ============================================================
let learnTopic = null, learnStep = 0, learnFeedback = '';

function renderLearn() {
  const topicId = screenParams.topicId;
  const topic = TOPICS.find(t => t.id === topicId);
  const lesson = LESSONS[topicId];
  if (!topic || !lesson) return navigate('dashboard');
  if (learnTopic !== topicId) { learnTopic = topicId; learnStep = 0; learnFeedback = ''; }

  updateProfile(p => {
    if (!p.topics[topicId]) p.topics[topicId] = {};
    if (p.topics[topicId].status === MASTERY_LEVELS.NOT_STARTED) p.topics[topicId].status = MASTERY_LEVELS.LEARNING;
  });

  if (learnStep >= lesson.length) { renderLearnComplete(topic); return; }

  const step = lesson[learnStep], num = learnStep + 1, tot = lesson.length;
  let body = '';

  if (step.type === 'explain' || step.type === 'example') {
    body = `<h3>${step.title}</h3><p>${step.content}</p>
      ${step.visual ? `<div class="visual-block">${step.visual}</div>` : ''}
      <button class="btn btn-primary" onclick="learnNext()">Next</button>`;
  } else if (step.type === 'try') {
    body = `<h3>Your turn</h3><p>${step.prompt}</p>
      <div style="display:flex;justify-content:center;gap:8px;align-items:center;margin:16px 0">
        <input type="text" class="answer-input" id="learn-answer" placeholder="?"
          onkeydown="if(event.key==='Enter')submitLearnAnswer('${esc(step.answer)}','${esc(step.hint)}','${esc(step.explanation)}')" autofocus>
        <button class="btn btn-primary" onclick="submitLearnAnswer('${esc(step.answer)}','${esc(step.hint)}','${esc(step.explanation)}')">Check</button>
      </div>
      <button class="btn btn-secondary btn-small" onclick="showLearnHint('${esc(step.hint)}')" style="display:block;margin:0 auto">Show hint</button>
      ${learnFeedback}`;
  } else if (step.type === 'practice') {
    renderLearnPractice(step, topic); return;
  }

  app.innerHTML = `<div class="screen-enter">
    ${renderHeader(topic.name)}
    <div class="step-counter">Step ${num} of ${tot}</div>
    <div class="progress-bar" style="margin-bottom:16px"><div class="progress-fill" style="width:${(num/tot)*100}%;background:var(--accent)"></div></div>
    <div class="card"><div class="lesson-step">${body}</div></div>
    <button class="btn btn-secondary btn-small" onclick="navigate('dashboard')" style="margin-top:8px">Back</button>
  </div>`;
  setTimeout(() => document.getElementById('learn-answer')?.focus(), 50);
}

function esc(s) { return (s || '').replace(/'/g, "\\'").replace(/"/g, '&quot;'); }

function showLearnHint(hint) { learnFeedback = `<div class="feedback feedback-hint">${hint}</div>`; render(); }

function submitLearnAnswer(expected, hint, explanation) {
  const input = document.getElementById('learn-answer'); if (!input) return;
  if (norm(input.value) === norm(expected)) {
    learnFeedback = `<div class="feedback feedback-correct">Correct! ${explanation}</div>
      <button class="btn btn-primary" onclick="learnNext()" style="margin-top:8px">Continue</button>`;
  } else {
    learnFeedback = `<div class="feedback feedback-wrong">Not quite. ${hint}</div>`;
  }
  render();
}

function learnNext() { learnStep++; learnFeedback = ''; render(); }

let practiceProblems = [], practiceIndex = 0, practiceScore = 0;

function renderLearnPractice(step, topic) {
  if (practiceProblems.length === 0 || practiceIndex === 0) {
    practiceProblems = []; practiceScore = 0;
    for (let i = 0; i < step.count; i++) practiceProblems.push(step.gen());
    practiceIndex = 0;
  }
  if (practiceIndex >= practiceProblems.length) { practiceProblems = []; practiceIndex = 0; learnNext(); return; }
  const prob = practiceProblems[practiceIndex];
  app.innerHTML = `<div class="screen-enter">
    ${renderHeader(topic.name + ' \u2014 Practice')}
    <div class="step-counter">Practice ${practiceIndex + 1} of ${practiceProblems.length}</div>
    <div class="card">
      <div class="problem-display">${prob.display}</div>
      <div style="display:flex;justify-content:center;gap:8px;align-items:center">
        <input type="text" class="answer-input" id="practice-answer" placeholder="?" onkeydown="if(event.key==='Enter')submitPracticeAnswer()" autofocus>
        <button class="btn btn-primary" onclick="submitPracticeAnswer()">Check</button>
      </div>
      ${learnFeedback}
    </div></div>`;
  setTimeout(() => document.getElementById('practice-answer')?.focus(), 50);
}

function submitPracticeAnswer() {
  const input = document.getElementById('practice-answer'); if (!input) return;
  const prob = practiceProblems[practiceIndex];
  if (norm(input.value) === norm(prob.answer)) {
    practiceScore++;
    learnFeedback = `<div class="feedback feedback-correct">Correct!</div>`;
    setTimeout(() => { practiceIndex++; learnFeedback = ''; render(); }, 800);
  } else {
    learnFeedback = `<div class="feedback feedback-wrong">Answer: ${prob.answer}</div>
      <button class="btn btn-primary btn-small" onclick="practiceIndex++;learnFeedback='';render()" style="margin-top:8px">Next</button>`;
  }
  render();
}

function renderLearnComplete(topic) {
  updateProfile(p => {
    if (!p.topics[topic.id]) p.topics[topic.id] = {};
    const s = p.topics[topic.id].status;
    if (s === MASTERY_LEVELS.LEARNING || s === MASTERY_LEVELS.NOT_STARTED) p.topics[topic.id].status = MASTERY_LEVELS.DRILLING;
  });
  learnTopic = null; learnStep = 0; learnFeedback = ''; practiceProblems = []; practiceIndex = 0;
  app.innerHTML = `<div class="screen-enter">
    ${renderHeader('Lesson Complete')}
    <div class="card" style="text-align:center">
      <h2>${topic.name} complete</h2>
      <p style="color:var(--text-secondary);margin:16px 0">Now build automaticity. Target: ${Math.round(MASTERY_THRESHOLD*100)}% accuracy.</p>
      <div class="btn-group" style="justify-content:center">
        <button class="btn btn-primary" onclick="navigate('drill',{topicId:'${topic.id}'})">Start Drilling</button>
        <button class="btn btn-secondary" onclick="navigate('dashboard')">Dashboard</button>
      </div>
    </div></div>`;
}

// ============================================================
// DRILL ENGINE
// ============================================================
let drillProblems = [], drillIndex = 0, drillAnswers = [], drillStartTime = 0, drillProblemStart = 0, drillTimerId = null, drillElapsed = 0;

function renderDrill() {
  const topicId = screenParams.topicId;
  const topic = TOPICS.find(t => t.id === topicId);
  if (!topic) return navigate('dashboard');

  if (drillProblems.length === 0 || screenParams._fresh) {
    screenParams._fresh = false;
    drillProblems = []; drillAnswers = []; drillIndex = 0; drillElapsed = 0;
    for (let i = 0; i < DRILL_COUNT; i++) drillProblems.push(topic.levels[i % topic.levels.length].gen());
    drillStartTime = Date.now(); drillProblemStart = Date.now();
    if (drillTimerId) clearInterval(drillTimerId);
    drillTimerId = setInterval(() => {
      drillElapsed = Math.floor((Date.now() - drillStartTime) / 1000);
      const el = document.getElementById('drill-timer');
      if (el) el.textContent = fmtTime(drillElapsed);
    }, 250);
  }

  if (drillIndex >= drillProblems.length) { finishDrill(topicId); return; }
  const prob = drillProblems[drillIndex];

  app.innerHTML = `<div class="screen-enter">
    ${renderHeader(topic.name + ' \u2014 Drill')}
    <div class="timer-bar">
      <span>${drillIndex+1} / ${DRILL_COUNT}</span>
      <span class="timer-value" id="drill-timer">${fmtTime(drillElapsed)}</span>
    </div>
    <div class="card">
      <div class="problem-display">${prob.display}</div>
      <div style="display:flex;justify-content:center;gap:8px;align-items:center">
        <input type="text" class="answer-input" id="drill-answer" placeholder="?" onkeydown="if(event.key==='Enter')submitDrillAnswer()" autofocus>
        <button class="btn btn-primary" onclick="submitDrillAnswer()">Go</button>
      </div>
      <p style="text-align:center;margin-top:8px;font-size:0.8rem;color:var(--text-secondary)">Recall first. Speed matters.</p>
    </div></div>`;
  setTimeout(() => document.getElementById('drill-answer')?.focus(), 50);
}

function submitDrillAnswer() {
  const input = document.getElementById('drill-answer'); if (!input) return;
  const prob = drillProblems[drillIndex];
  drillAnswers.push({ problem: prob.display, given: input.value.trim(), expected: prob.answer, correct: norm(input.value) === norm(prob.answer), timeMs: Date.now() - drillProblemStart });
  drillIndex++; drillProblemStart = Date.now(); render();
}

function finishDrill(topicId) {
  if (drillTimerId) { clearInterval(drillTimerId); drillTimerId = null; }
  const totalTime = drillElapsed;
  const correct = drillAnswers.filter(a => a.correct).length;
  const accuracy = correct / drillAnswers.length;
  const avgTime = Math.round(drillAnswers.reduce((s, a) => s + a.timeMs, 0) / drillAnswers.length / 100) / 10;
  const mastered = accuracy >= MASTERY_THRESHOLD;

  updateProfile(p => {
    if (!p.topics[topicId]) p.topics[topicId] = {};
    p.drillHistory.push({ topicId, date: new Date().toISOString(), accuracy, avgTime, totalTime, count: drillAnswers.length });
    if (mastered) p.topics[topicId].status = MASTERY_LEVELS.MASTERED;
    else if (p.topics[topicId].status !== MASTERY_LEVELS.MASTERED) p.topics[topicId].status = MASTERY_LEVELS.DRILLING;
  });

  screenParams = { topicId, answers: drillAnswers, accuracy, avgTime, totalTime, mastered };
  drillProblems = []; drillAnswers = []; drillIndex = 0;
  currentScreen = 'drill_results'; render();
}

function renderDrillResults() {
  const { topicId, answers, accuracy, avgTime, totalTime, mastered } = screenParams;
  const topic = TOPICS.find(t => t.id === topicId);
  const correct = answers.filter(a => a.correct).length;

  app.innerHTML = `<div class="screen-enter">
    ${renderHeader('Drill Results')}
    ${mastered
      ? `<div class="feedback feedback-correct" style="text-align:center;font-size:1.1rem;font-weight:600;margin-bottom:12px">${topic.name} \u2014 Mastered!</div>`
      : `<div class="feedback feedback-info" style="text-align:center;margin-bottom:12px">${Math.round(accuracy*100)}% accuracy. Need ${Math.round(MASTERY_THRESHOLD*100)}% to master.</div>`
    }
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-value">${correct}/${answers.length}</div><div class="stat-label">Correct</div></div>
      <div class="stat-card"><div class="stat-value">${Math.round(accuracy*100)}%</div><div class="stat-label">Accuracy</div></div>
      <div class="stat-card"><div class="stat-value">${avgTime}s</div><div class="stat-label">Avg Time</div></div>
      <div class="stat-card"><div class="stat-value">${fmtTime(totalTime)}</div><div class="stat-label">Total</div></div>
    </div>
    <div class="card">
      <h2>Details</h2>
      <table class="results-table"><thead><tr><th>Problem</th><th>You</th><th>Answer</th><th>Time</th><th></th></tr></thead><tbody>
      ${answers.map(a => `<tr>
        <td style="font-family:var(--mono)">${a.problem}</td>
        <td style="font-family:var(--mono)">${a.given || '\u2014'}</td>
        <td style="font-family:var(--mono)">${a.expected}</td>
        <td>${(a.timeMs/1000).toFixed(1)}s</td>
        <td class="${a.correct ? 'correct' : 'wrong'}">${a.correct ? 'O' : 'X'}</td>
      </tr>`).join('')}
      </tbody></table>
    </div>
    <div class="btn-group" style="margin-top:8px">
      <button class="btn btn-primary" onclick="screenParams={topicId:'${topicId}',_fresh:true};navigate('drill',screenParams)">Drill Again</button>
      <button class="btn btn-secondary" onclick="navigate('learn',{topicId:'${topicId}'})">Review Lesson</button>
      <button class="btn btn-secondary" onclick="navigate('dashboard')">Dashboard</button>
    </div></div>`;
}

function fmtTime(s) { return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; }

// ============================================================
// INIT
// ============================================================
render();
