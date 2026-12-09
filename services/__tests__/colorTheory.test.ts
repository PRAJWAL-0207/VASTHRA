import { evaluateColorMatch } from '../colorTheory';

function assertOk(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, message?: string): void {
  if (actual !== expected) {
    throw new Error(
      `Assertion failed${message ? ` (${message})` : ''}: expected ${String(expected)}, received ${String(actual)}`
    );
  }
}

interface TestCase {
  name: string;
  run: () => void;
}

const tests: TestCase[] = [
  {
    name: 'Excellent: White shirt + Navy trousers + Brown shoes + Brown accessory for Office / Formal',
    run: () => {
      const result = evaluateColorMatch({
        topColor: 'white',
        bottomColor: 'navy',
        shoesColor: 'brown',
        accessoryColor: 'brown',
        occasion: 'Office',
        style: 'Formal',
      });
      assertOk(result.score >= 88 && result.score <= 98, `Expected >= 88, got ${result.score}`);
      assertEqual(result.rating, 'EXCELLENT');
      assertEqual(result.occasionSuitability.fit, 'Perfect');
      assertOk(!result.explanation.includes('an flawless'), 'Must use "a flawless" instead of "an flawless"');
      assertOk(result.explanation.includes('a flawless sartorial harmony'), `Unexpected phrasing: ${result.explanation}`);
    },
  },
  {
    name: 'Excellent: Cream + Maroon + Beige for Wedding / Traditional',
    run: () => {
      const result = evaluateColorMatch({
        topColor: 'cream',
        bottomColor: 'maroon',
        shoesColor: 'beige',
        accessoryColor: 'brown',
        occasion: 'Wedding',
        style: 'Traditional',
      });
      assertOk(result.score >= 88 && result.score <= 98, `Expected >= 88, got ${result.score}`);
      assertEqual(result.rating, 'EXCELLENT');
      assertEqual(result.occasionSuitability.fit, 'Perfect');
    },
  },
  {
    name: 'Good (not inflated to 99): Navy + Beige + Black shoes without accessory for Casual / Smart Casual',
    run: () => {
      const result = evaluateColorMatch({
        topColor: 'navy',
        bottomColor: 'beige',
        shoesColor: 'black',
        occasion: 'Casual',
        style: 'Smart Casual',
      });
      assertOk(result.score >= 75 && result.score <= 87, `Expected GOOD range 75-87, got ${result.score}`);
      assertEqual(result.rating, 'GOOD');
    },
  },
  {
    name: 'Average: White top + Beige trousers + White sneakers for Wedding / Formal scores clearly lower',
    run: () => {
      const result = evaluateColorMatch({
        topColor: 'white',
        bottomColor: 'beige',
        shoesColor: 'white',
        occasion: 'Wedding',
        style: 'Formal',
      });
      assertOk(result.score >= 55 && result.score < 75, `Expected < 75 due to casual shoes at Formal Wedding, got ${result.score}`);
      assertOk(result.rating === 'AVERAGE' || result.rating === 'POOR', `Unexpected rating: ${result.rating}`);
      assertEqual(result.occasionSuitability.fit, 'Fair');
    },
  },
  {
    name: 'Average: Unconventional Blue + Yellow + Black shoes for Casual / Smart Casual',
    run: () => {
      const result = evaluateColorMatch({
        topColor: 'blue',
        bottomColor: 'yellow',
        shoesColor: 'black',
        occasion: 'Casual',
        style: 'Smart Casual',
      });
      assertOk(result.score >= 60 && result.score <= 74, `Expected AVERAGE range 60-74, got ${result.score}`);
      assertEqual(result.rating, 'AVERAGE');
    },
  },
  {
    name: 'Bad / Poor: Orange top + Pink bottom + Red shoes for Office / Formal scores POOR',
    run: () => {
      const result = evaluateColorMatch({
        topColor: 'orange',
        bottomColor: 'pink',
        shoesColor: 'red',
        occasion: 'Office',
        style: 'Formal',
      });
      assertOk(result.score < 50, `Expected < 50, got ${result.score}`);
      assertEqual(result.rating, 'POOR');
      assertEqual(result.occasionSuitability.fit, 'Not Recommended');
    },
  },
  {
    name: 'Bad / Poor: Red + Purple + Yellow shoes even for Casual scores POOR',
    run: () => {
      const result = evaluateColorMatch({
        topColor: 'red',
        bottomColor: 'purple',
        shoesColor: 'yellow',
        occasion: 'Casual',
        style: 'Streetwear',
      });
      assertOk(result.score < 55, `Expected < 55, got ${result.score}`);
      assertEqual(result.rating, 'POOR');
    },
  },
  {
    name: 'Occasion & style sensitivity: White/Black/Black for Office/Formal beats Orange/Black/White by >= 25 pts',
    run: () => {
      const formalClassic = evaluateColorMatch({
        topColor: 'white',
        bottomColor: 'black',
        shoesColor: 'black',
        accessoryColor: 'black',
        occasion: 'Office',
        style: 'Formal',
      });
      const orangeInOffice = evaluateColorMatch({
        topColor: 'orange',
        bottomColor: 'black',
        shoesColor: 'white',
        occasion: 'Office',
        style: 'Formal',
      });
      assertOk(
        formalClassic.score - orangeInOffice.score >= 25,
        `Expected >= 25pt difference, got formal=${formalClassic.score} vs orange=${orangeInOffice.score}`
      );
    },
  },
];

export function runColorTheoryTests(): number {
  let passed = 0;
  for (const tc of tests) {
    tc.run();
    console.log(`PASS: ${tc.name}`);
    passed++;
  }
  console.log(`\nAll ${passed}/${tests.length} colorTheory tests passed.`);
  return passed;
}

runColorTheoryTests();
