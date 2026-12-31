// The death clock (#374): the Death tab's ▶ Play. Its research lives in content/death-clock.json (the SSA life table,
// every answer's hazard ratio and the study it comes from). This file does the one thing that's best done at build time:
// the calibration against Li et al. 2018, so the browser only multiplies and adds.
//
// How a clock is worked out (DeathClockQuiz.astro does the same sums in the browser):
//   - qx: the chance of dying within a year at each exact age, by sex (SSA 2023 period life table).
//   - Each answer is a hazard ratio (HR). The five lifestyle answers overlap (smokers drink more, and so on), so their
//     log-HRs are added up (s) and mapped through one straight line, log(HR) = k × (s − s0), fitted so that Li 2018's
//     "all five low-risk" and "none" at age 50 land on its life expectancies (37.6 and 25.5 more years for men, 43.1 and
//     29.0 for women). Sleep, people and conditions multiply on top, unscaled.
//   - Every qx from the visitor's age on is multiplied by the combined HR, and remaining life expectancy is the sum of
//     the survivors, the way the SSA table and the ERFC 2015 and Fadnes 2022 papers turn HRs into years.
import data from '../../content/death-clock.json';

// Deo's own death clock: the Death tab's LedClock and the quiz's top clock (Miku Day, 3/9/2076 at 3:39:39 AM Central;
// that date is in daylight saving time, so UTC-5).
export const DEO_DEATH = '2076-03-09T03:39:39-05:00';

export type Sex = 'male' | 'female';
type Option = { id: string; label: string; hr?: number; max?: number };
type Question = {
  id: string;
  kind: string;
  prompt: string;
  source: string;
  lifestyle?: boolean;
  noGift?: boolean;
  name?: string;
  options?: Option[];
};

const table = data.lifeTable as { male: number[]; female: number[] };
const questions = data.questions as Question[];

/** Remaining life expectancy at a whole age, with every qx from there on multiplied by hr (deaths mid-year, as SSA does). */
export function lifeExpectancy(qx: number[], age: number, hr: number) {
  let alive = 1;
  let years = 0;
  for (let a = Math.max(0, Math.floor(age)); a < qx.length; a++) {
    const q = Math.min(1, qx[a] * hr);
    years += alive * (1 - q / 2);
    alive *= 1 - q;
  }
  return years;
}

const hrOf = (id: string, option: string) =>
  questions.find((q) => q.id === id)!.options!.find((o) => o.id === option)!.hr!;
const lifestyleScore = (answers: Record<string, string>) =>
  Object.entries(answers).reduce((s, [id, option]) => s + Math.log(hrOf(id, option)), 0);

// The log-HR that gives a target life expectancy at an age (bisection; life expectancy falls as the HR rises).
function logHrFor(qx: number[], age: number, target: number) {
  let lo = -6;
  let hi = 6;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (lifeExpectancy(qx, age, Math.exp(mid)) > target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

const cal = data.calibration;
const sBest = lifestyleScore(cal.best);
const sWorst = lifestyleScore(cal.worst);
function fit(sex: Sex) {
  const mBest = logHrFor(table[sex], cal.age, cal[sex].best);
  const mWorst = logHrFor(table[sex], cal.age, cal[sex].worst);
  const k = (mWorst - mBest) / (sWorst - sBest);
  return { k, s0: sBest - mBest / k };
}
export const calibration = { male: fit('male'), female: fit('female') };

// The build stops if the fit doesn't reproduce Li 2018 (to a tenth of a year) or the life table doesn't reproduce SSA's
// own life expectancy at birth (75.79 men, 81.06 women for 2023).
{
  const check = (sex: Sex, answers: Record<string, string>, want: number) => {
    const { k, s0 } = calibration[sex];
    const got = lifeExpectancy(table[sex], cal.age, Math.exp(k * (lifestyleScore(answers) - s0)));
    if (Math.abs(got - want) > 0.1)
      throw new Error(`Death clock: calibration is off for ${sex}: ${got.toFixed(2)} vs ${want}`);
  };
  for (const sex of ['male', 'female'] as Sex[]) {
    check(sex, cal.best, cal[sex].best);
    check(sex, cal.worst, cal[sex].worst);
  }
  const e0 = (sex: Sex) => lifeExpectancy(table[sex], 0, 1);
  if (Math.abs(e0('male') - 75.79) > 0.02 || Math.abs(e0('female') - 81.06) > 0.02) {
    throw new Error(
      `Death clock: life table gives ${e0('male').toFixed(2)} / ${e0('female').toFixed(2)} at birth, SSA says 75.79 / 81.06`,
    );
  }
}

/** Everything DeathClockQuiz needs, ready to pass as props. */
export const deathClock = {
  table,
  questions,
  calibration,
  sources: data.sources as { id: string; label: string; href: string }[],
  words: data.words as Record<string, string>,
};

/** The research behind the clock, as the Death tab's first group of link buttons. */
export const deathClockLinks = deathClock.sources.map((s) => ({ href: s.href, label: s.label }));
