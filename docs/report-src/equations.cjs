// Equations used in the report, written as Word equations (OMML). Referenced from the Markdown
// sources as {{eq name #eq:label}}; build.cjs numbers them by chapter.
"use strict";

module.exports = (docx) => {
  const { MathRun, MathFraction, MathSum, MathSubScript, MathSuperScript, MathRadical, MathRoundBrackets } = docx;
  const r = (t) => new MathRun(t);
  const frac = (num, den) => new MathFraction({ numerator: [].concat(num), denominator: [].concat(den) });
  const sum = (children, sub, sup) => new MathSum({ children: [].concat(children), subScript: sub ? [].concat(sub) : undefined, superScript: sup ? [].concat(sup) : undefined });
  const subs = (base, sub) => new MathSubScript({ children: [].concat(base), subScript: [].concat(sub) });
  const sups = (base, sup) => new MathSuperScript({ children: [].concat(base), superScript: [].concat(sup) });

  return {
    // Spärck Jones (1972): inverse document frequency
    "idf-classic": () => [r("idf(t) = log"), new MathRoundBrackets({ children: [frac(r("N"), r("df(t)"))] })],
    // Smoothed form used by the matcher
    idf: () => [r("idf(t) = ln"), new MathRoundBrackets({ children: [frac(r("1 + N"), r("1 + df(t)"))] }), r(" + 1")],
    weight: () => [r("w(t, d) = tf(t, d) × idf(t)")],
    // General forms reviewed in Chapter Two
    "cosine-general": () => [r("cos(A, B) = "), frac(sum([subs(r("a"), r("i")), r(" × "), subs(r("b"), r("i"))], r("i=1"), r("n")), r("‖A‖ × ‖B‖"))],
    "dice-general": () => [r("Dice(X, Y) = "), frac(r("2 × n(X ∩ Y)"), r("n(X) + n(Y)"))],
    cosine: () => [r("cos(q, d) = "), frac(sum(r("w(t, q) × w(t, d)"), r("t")), [r("‖q‖ × ‖d‖")])],
    norm: () => [r("‖d‖ = "), new MathRadical({ children: [sum(sups(r("w(t, d)"), r("2")), r("t"))] })],
    // n(X) is the number of trigrams in X (vertical bars are avoided: LibreOffice misreads them)
    dice: () => [r("tri(q, d) = "), frac(r("2 × n(G(q) ∩ G(d))"), r("n(G(q)) + n(G(d))"))],
    score: () => [r("score(q, d) = 0.8 × cos(q, d) + 0.2 × tri(q, d)")],
    accuracy: () => [r("Accuracy = "), frac(r("TP + TN"), r("TP + TN + FP + FN"))],
    precision: () => [r("Precision = "), frac(r("TP"), r("TP + FP"))],
    recall: () => [r("Recall = "), frac(r("TP"), r("TP + FN"))],
    f1: () => [r("F1 = "), frac(r("2 × Precision × Recall"), r("Precision + Recall"))],
    sus: () => [
      r("SUS = 2.5 × "),
      new MathRoundBrackets({
        children: [
          sum(new MathRoundBrackets({ children: [subs(r("x"), r("i")), r(" − 1")] }), r("i=1,3,5,7,9")),
          r(" + "),
          sum(new MathRoundBrackets({ children: [r("5 − "), subs(r("x"), r("i"))] }), r("i=2,4,6,8,10")),
        ],
      }),
    ],
  };
};
