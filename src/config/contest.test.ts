import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTEST, contestStart } from './contest';

const START = '2027-05-31T10:00+05:00';
const FULL = { date: '31.05.2027', time: '10:00' };

test('the date set for the contest can be read', () => {
  assert.doesNotThrow(() => contestStart(CONTEST.startsAt, new Date(0)));
});

test('no date is shown until one is set', () => {
  assert.equal(contestStart(null), null);
});

test('a set date is shown in Tashkent time', () => {
  assert.deepEqual(contestStart(START, new Date('2027-05-20T00:00Z')), FULL);
});

test('a day without a time is shown until that day ends in Tashkent', () => {
  const day = { date: '31.05.2027', time: null };
  assert.deepEqual(contestStart('2027-05-31', new Date('2027-05-20T00:00Z')), day);
  assert.deepEqual(contestStart('2027-05-31', new Date('2027-05-31T23:59+05:00')), day);
  assert.equal(contestStart('2027-05-31', new Date('2027-06-01T00:00+05:00')), null);
});

test('the date stays on the contest day and goes away after it', () => {
  assert.deepEqual(contestStart(START, new Date('2027-05-31T12:00+05:00')), FULL);
  assert.equal(contestStart(START, new Date('2027-06-02T00:00+05:00')), null);
});

test('a mistyped date is reported', () => {
  assert.throws(() => contestStart('31.05.2027 soon'));
});
