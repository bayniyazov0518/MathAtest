import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTEST, contestStartLabel } from './contest';

const START = '2027-05-31T10:00+05:00';

test('the date set for the contest can be read', () => {
  assert.doesNotThrow(() => contestStartLabel(CONTEST.startsAt));
});

test('no date is shown until one is set', () => {
  assert.equal(contestStartLabel(null), null);
});

test('a set date is shown in Tashkent time', () => {
  assert.equal(contestStartLabel(START, new Date('2027-05-20T00:00Z')), '31.05.2027, 10:00');
});

test('the date stays on the contest day and goes away after it', () => {
  assert.equal(contestStartLabel(START, new Date('2027-05-31T12:00+05:00')), '31.05.2027, 10:00');
  assert.equal(contestStartLabel(START, new Date('2027-06-02T00:00+05:00')), null);
});

test('a mistyped date is reported', () => {
  assert.throws(() => contestStartLabel('31.05.2027 soon'));
});
