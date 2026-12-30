import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Timestamp } from 'firebase/firestore';
import { byOpening, deadlineOf, formatTashkent, fromTimeField, phaseOf, toTimeField } from './schedule';

const stamp = (iso: string) => {
  const date = new Date(iso);
  return { toMillis: () => date.getTime(), toDate: () => date } as Timestamp;
};

test('the time typed by an admin is Tashkent time, and is shown back the same', () => {
  const at = fromTimeField('2027-01-30T00:30')!;
  assert.equal(at.toISOString(), '2027-01-29T19:30:00.000Z');
  assert.equal(formatTashkent(at), '30.01.2027, 00:30');
  assert.equal(toTimeField(at), '2027-01-30T00:30');
  assert.equal(fromTimeField(''), null);
  assert.equal(toTimeField(undefined), '');
});

test('a scheduled test opens and closes on time, others are always open', () => {
  const contest = { opensAt: stamp('2027-01-30T05:00Z'), closesAt: stamp('2027-01-30T07:00Z') };
  const phase = (iso: string) => phaseOf(contest, Date.parse(iso));
  assert.equal(phase('2027-01-30T04:59:59Z'), 'upcoming');
  assert.equal(phase('2027-01-30T05:00Z'), 'open');
  assert.equal(phase('2027-01-30T07:00Z'), 'closed');
  assert.equal(phaseOf({}), 'open');
});

test('a test started late ends when it closes', () => {
  const contest = { durationMin: 120, closesAt: stamp('2027-01-30T07:00Z') };
  assert.equal(deadlineOf(contest, Date.parse('2027-01-30T06:30Z')), Date.parse('2027-01-30T07:00Z'));
  assert.equal(deadlineOf(contest, Date.parse('2027-01-30T04:00Z')), Date.parse('2027-01-30T06:00Z'));
  assert.equal(deadlineOf({ durationMin: 10 }, 0), 600_000);
});

test('open tests are listed first, then by opening time, and closed ones last', () => {
  const at = (id: string, opens?: string, closes?: string) => ({
    id, ...(opens && { opensAt: stamp(opens) }), ...(closes && { closesAt: stamp(closes) }),
  });
  const list = [
    at('closed early', '2027-01-01T05:00Z', '2027-01-02T05:00Z'),
    at('later', '2027-03-01T05:00Z'),
    at('soon', '2027-02-01T05:00Z', '2027-02-02T05:00Z'),
    at('always'),
    at('closed late', undefined, '2027-01-20T05:00Z'),
    at('running', '2027-01-29T05:00Z', '2027-01-31T05:00Z'),
  ];
  const ids = (iso: string) => byOpening(list, Date.parse(iso)).map((item) => item.id);
  assert.deepEqual(ids('2027-01-30T05:00Z'), ['always', 'running', 'soon', 'later', 'closed late', 'closed early']);
  assert.deepEqual(ids('2027-02-01T05:00Z').slice(0, 3), ['soon', 'always', 'later']);
});
