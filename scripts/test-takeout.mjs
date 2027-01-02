// The yearly Google Takeout refresh (scripts/takeout.mjs and the two scripts it runs), on a made-up export: what ends up in
// the three public files, and above all what never does: places, blood glucose, weight. Run with `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { workshop } from './testing/workshop.mjs';

const OUT = { CYCLING_OUT: 'out/rides.json', BIOMARKERS_OUT: 'out/daily.json', BODY_FAT_OUT: 'out/body-fat.json' };
const csv = (head, ...rows) => [head, ...rows].map((r) => r.join(',')).join('\r\n') + '\r\n';

// ---------------------------------------------------------------- bike rides

const EXERCISE = [
  'exercise_id',
  'activity_name',
  'exercise_start',
  'exercise_end',
  'utc_offset',
  'log_type',
  'summary_distance_mm',
  'summary_avg_heart_rate',
  'summary_calories_kcal',
  'summary_elevation_gain_mm',
  'location_metadata',
];
const ride = (id, name, start, end, type = 'TRACKER', km = '', more = ['', '', '']) => [
  id,
  name,
  start,
  end,
  '-05:00',
  type,
  km && km * 1e6,
  ...more,
  '"Somewhere, ""secret"""',
];

test('rides: from every kind of export, each once, with no place in them', () => {
  const shop = workshop();
  shop.write(
    'Takeout/Google Health/UserExercises_2026.csv',
    csv(
      EXERCISE,
      ride('1', 'Mountain Bike', '2026-07-04T15:00:00Z', '2026-07-04T16:00:00Z', 'TRACKER', 10, [131.6, 400.2, 250400]),
      ride('2', 'Bike', '2026-07-05T02:00:00Z', '2026-07-05T02:30:00Z', 'AUTO_DETECTED'),
      ride('3', 'Spinning', '2026-07-06T15:00:00Z', '2026-07-06T15:45:00Z'),
      ride('4', 'Walk', '2026-07-07T15:00:00Z', '2026-07-07T15:45:00Z'),
      ride('5', 'Bike', '2026-07-08T15:00:00Z', '2026-07-08T15:02:00Z'),
      ride('6', 'Bike', '2026-07-09T00:00:00Z', '2026-07-09T10:00:00Z'),
      ride('7', 'Outdoor Bike', '2026-07-10T15:00:00Z', '2026-07-10T16:00:00Z'),
      ride('8', 'Bike', 'not a time', '2026-07-10T16:00:00Z'),
    ),
  );
  // Ride 7 has no distance, but the watch wrote down where it was: 30 points, about 111 m apart, and one wild jump.
  const points = Array.from({ length: 30 }, (_, n) => [
    new Date(Date.UTC(2026, 6, 10, 15, n)).toISOString(),
    (10 + n / 1000).toFixed(4),
    '20.0',
  ]);
  points.push(['2026-07-10T15:30:00Z', '50.0', '20.0'], ['2026-07-10T15:30:00Z', '50.0', '20.0'], ['bad', '0', '0']);
  shop.write(
    'Takeout/Google Health/gps_location_2026-07-10.csv',
    csv(['timestamp', 'latitude', 'longitude'], ...points.reverse()),
  );
  shop.write('Takeout/Fitbit/exercise-0.json', [
    {
      logId: 9,
      activityName: 'Bike',
      startTime: '01/15/19 08:30:00',
      activeDuration: 3600000,
      distance: 10,
      distanceUnit: 'Mile',
      averageHeartRate: 120,
      calories: 300,
      logType: 'manual',
    },
    { activityName: 'Bike', startTime: 'yesterday' },
    { activityName: 'Swim', startTime: '01/15/19 08:30:00' },
  ]);
  shop.write('Takeout/Fit/All Sessions/2020-06-13T21_08_59.094-05_00_BIKING.json', {
    fitnessActivity: 'biking',
    startTime: '2020-06-14T02:08:59.094Z',
    endTime: '2020-06-14T02:58:59.094Z',
    aggregate: [
      { metricName: 'com.google.distance.delta', floatValue: 12000 },
      { metricName: 'com.google.calories.expended', floatValue: 350 },
    ],
  });
  shop.write('Takeout/Fit/All Sessions/2020-06-14T21_08_59.094-05_00_WALKING.json', { fitnessActivity: 'walking' });
  // The same ride as the one above, a minute later and a little longer.
  shop.write(
    'Takeout/Fit/Activities/2020-06-13T21_09_59.094-05_00_BIKING.tcx',
    '<Activities><Activity Sport="Biking"><Id>2020-06-14T02:09:59.094Z</Id><Lap StartTime="2020-06-14T02:09:59.094Z">' +
      '<TotalTimeSeconds>3000</TotalTimeSeconds><DistanceMeters>12500</DistanceMeters><Track><Trackpoint>' +
      '<DistanceMeters>99999</DistanceMeters></Trackpoint></Track></Lap></Activity></Activities>',
  );
  shop.write('Takeout/Fit/Activities/2020-06-15_RUNNING.tcx', '<Activity Sport="Running"><Id>x</Id></Activity>');
  shop.write('Takeout/Fitbit/exercise-1.json', 'not json');

  const { code, said } = shop.run('cycling-from-takeout.mjs', ['Takeout'], { env: OUT });
  assert.equal(code, 0, said);
  assert.match(said, /Skipped .*exercise-1\.json/);
  assert.match(said, /1 were the same ride twice/);
  assert.match(said, /Left out 2 logs .*: 2026-07-08 \(2 min\), 2026-07-08 \(600 min\)/);
  const { rides, medianKmh } = shop.json('out/rides.json');
  assert.equal(medianKmh, 14.7);
  assert.deepEqual(rides, [
    {
      date: '2019-01-15',
      hour: 8,
      minutes: 60,
      km: 16.09,
      kind: 'outdoor',
      how: 'logged',
      source: 'Fitbit',
      hr: 120,
      kcal: 300,
    },
    {
      date: '2020-06-13',
      hour: 21,
      minutes: 51,
      km: 12.5,
      kind: 'outdoor',
      how: 'logged',
      source: 'Google Fit',
      kcal: 350,
    },
    {
      date: '2026-07-04',
      hour: 10,
      minutes: 60,
      km: 10,
      kind: 'mountain',
      how: 'logged',
      source: 'Google Health',
      hr: 132,
      kcal: 400,
      climbM: 250,
    },
    {
      date: '2026-07-04',
      hour: 21,
      minutes: 30,
      km: 7.35,
      kind: 'outdoor',
      how: 'auto',
      source: 'Google Health',
      estimated: true,
    },
    { date: '2026-07-06', hour: 10, minutes: 45, km: 0, kind: 'indoor', how: 'logged', source: 'Google Health' },
    { date: '2026-07-10', hour: 10, minutes: 60, km: 3.22, kind: 'outdoor', how: 'logged', source: 'Google Health' },
  ]);
  assert.doesNotMatch(shop.read('out/rides.json'), /secret|Somewhere|lat|10\.0/);
});

// ---------------------------------------------------------------- biomarkers

const daily = (name, column, ...values) => [
  `Takeout/Google Health/Physical/${name}/${name}.csv`,
  csv(['timestamp', column], ...values.map((v, n) => [`2026-01-0${n + 1}T00:00:00Z`, v])),
];
/** A made-up export: three days of it, with the files that must stay closed beside the ones that are read. */
function health(shop) {
  const files = [
    daily('Daily Resting Heart Rate', 'beats per minute', '', 52.34, 51),
    daily('Daily Heart Rate Variability', 'average heart rate variability milliseconds', '', 41.26, 39),
    daily('Daily Oxygen Saturation', 'average percentage', '', 96.04, 'none'),
    daily('Daily Respiratory Rate', 'breaths per minute', '', 14.5, 15),
    daily('Daily Readiness', 'score', '', 71, 80),
    daily('Daily Sleep Temperature Derivations', 'nightly temperature celsius', '', 33.333, 34),
  ];
  for (const [file, text] of files) shop.write(file, text);
  const minutes = (column, ...rows) => csv(['timestamp', column], ...rows);
  // 05:30 UTC is still the day before in Chicago.
  shop.write(
    'Takeout/Google Health/Steps/steps.csv',
    minutes('steps', ['2026-01-01T18:00:00Z', 9], ['2026-01-02T18:00:00Z', 100], ['2026-01-03T05:30:00Z', 20]),
  );
  shop.write(
    'Takeout/Google Health/Active Zone Minutes/azm.csv',
    minutes('total minutes', ['2026-01-02T18:00:00Z', 12]),
  );
  shop.write(
    'Takeout/Google Health/Body Fat/fat.csv',
    minutes(
      'body fat percentage',
      ['2025-06-01T12:00:00Z', 20],
      ['2025-07-01T12:00:00Z', 21.3],
      ['2026-01-02T12:00:00Z', 19],
    ),
  );
  shop.write('Takeout/Google Health/Stress Score.csv', csv(['DATE', 'STRESS_SCORE'], ['2026-01-02T00:00:00', 77]));
  const SLEEP = ['sleep_start', 'sleep_end', 'start_utc_offset', 'end_utc_offset', 'minutes_asleep'];
  shop.write(
    'Takeout/Google Health/UserSleeps_2026.csv',
    csv(
      SLEEP,
      ['2026-01-02T07:30:00Z', '2026-01-02T14:00:00Z', '-06:00', '-06:00', 380], // 1:30 in the morning
      ['2026-01-02T20:00:00Z', '2026-01-02T20:30:00Z', '-06:00', '-06:00', 25], // a nap
      ['2026-01-02T22:45:00Z', '2026-01-03T06:00:00Z', '+00:00', '+00:00', 420], // already local time
      ['', '', '', '', 300],
    ),
  );
  shop.write(
    'Takeout/Google Health/UserSleepScores_2026.csv',
    csv(
      ['score_time', 'score_utc_offset', 'overall_score', 'deep_sleep_minutes', 'rem_sleep_percent'],
      ['2026-01-02T14:00:00Z', '-06:00', 81.6, 70, 20.26],
      ['', '', 1, 1, 1],
    ),
  );
  const kinds = { Bike: 'TRACKER', Cycling: 'AUTO_DETECTED', Run: '', Walk: '', Elliptical: '', Weights: '', Yoga: '' };
  shop.write(
    'Takeout/Google Health/UserExercises_2026.csv',
    csv(
      ['activity_name', 'log_type', 'exercise_start', 'exercise_end', 'utc_offset', 'location_metadata'],
      ...Object.entries(kinds).map(([name, type]) => [
        name,
        type,
        '2026-01-03T01:00:00Z',
        '2026-01-03T01:20:00Z',
        '-06:00',
        'secret',
      ]),
      ['Run', '', '2026-01-03T01:00:00Z', '2026-01-03T01:05:00Z', '-06:00', 'secret'], // too short
      ['Run', '', '', '', '', ''],
    ),
  );
  shop.write(
    'Takeout/Google Health/Biometrics/Glucose 2026.csv',
    csv(['timestamp', 'glucose'], ['2026-01-02', 'secret']),
  );
  shop.write('Takeout/Google Health/gps_location_2026-01-02.csv', 'secret');
}

test('biomarkers: one line a day, by the day at home, and only from the files on the list', () => {
  const shop = workshop();
  health(shop);
  const { code, said } = shop.run('biomarkers-from-takeout.mjs', ['Takeout'], { env: OUT });
  assert.equal(code, 0, said);
  assert.match(said, /2 others never opened/);
  assert.deepEqual(shop.json('out/daily.json').days, [
    {
      ...{ date: '2026-01-02', rhr: 52.3, hrv: 41.3, spo2: 96, resp: 14.5, ready: 71, skinC: 33.33, stress: 77 },
      ...{ sleepMin: 380, bedH: 25.5, sleepScore: 82, deep: 70, rem: 20.3, steps: 120, azm: 12 },
      ...{ exWalk: 20, exBike: 20, exCardio: 20, exRun: 20, exStrength: 20, exOther: 40 },
    },
    { date: '2026-01-03', rhr: 51, hrv: 39, resp: 15, ready: 80, skinC: 34, sleepMin: 420, bedH: 22.75 },
  ]);
  assert.deepEqual(shop.json('out/body-fat.json').years, [
    { year: 2025, percent: 20.7, readings: 2 },
    { year: 2026, percent: 19, readings: 1 },
  ]);
  assert.doesNotMatch(shop.read('out/daily.json') + shop.read('out/body-fat.json'), /secret|glucose/i);
});

// ---------------------------------------------------------------- both, and the check

test('the whole refresh ends with a privacy check, which passes on what it wrote', () => {
  const shop = workshop();
  health(shop);
  fs.mkdirSync(shop.at('out'));
  const { code, said } = shop.run('takeout.mjs', ['Takeout'], { env: { TAKEOUT_OUT: 'out' } });
  assert.equal(code, 0, said);
  assert.match(said, /Privacy check passed/);
  assert.equal(shop.json('out/rides.json').rides.length, 1, 'both logs start together: one ride');
});

test('the privacy check stops on a field nobody expects, and on a place', () => {
  const shop = workshop();
  const files = (rides) => {
    shop.write('content/cycling/rides.json', rides);
    shop.write('content/biomarkers/daily.json', { days: [{ date: '2026-01-01', rhr: 50 }] });
    shop.write('content/gym/body-fat.json', { years: [] });
    return shop.run('takeout.mjs', ['--check']);
  };
  assert.equal(files({ rides: [{ date: '2026-01-01' }] }).code, 0);
  const { code, said } = files({ owner: 'x', rides: [{ date: '2026-01-01', latitude: 1 }] });
  assert.equal(code, 1);
  assert.match(said, /PRIVACY CHECK FAILED/);
  assert.match(said, /unexpected field "owner"/);
  assert.match(said, /unexpected field "latitude" in rides/);
  assert.match(said, /has a location or medical field/);
});

test('without a folder they say how to run them', () => {
  const shop = workshop();
  for (const script of ['takeout.mjs', 'cycling-from-takeout.mjs', 'biomarkers-from-takeout.mjs']) {
    const { code, said } = shop.run(script);
    assert.equal(code, 1);
    assert.match(said, /^Usage: /);
  }
  assert.equal(shop.run('takeout.mjs', ['nowhere']).code, 1, 'and it stops when the first script does');
});
