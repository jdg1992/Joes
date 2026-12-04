import assert from 'node:assert/strict'
import test from 'node:test'
import {
  addDays,
  appliesOn,
  dueInstant,
  formatClock,
  isISODate,
  isOverdue,
  todayISO,
  weekdayIndex,
} from './schedule'

const ZONE = 'America/New_York'

test('Friday 4 December 2026 is weekday 5', () => {
  assert.equal(weekdayIndex('2026-12-04'), 5)
  assert.equal(weekdayIndex('2026-12-03'), 4)
})

test('today follows the shop time zone, not the server clock', () => {
  assert.equal(todayISO(new Date('2026-12-04T04:30:00.000Z'), ZONE), '2026-12-03')
  assert.equal(todayISO(new Date('2026-12-04T05:30:00.000Z'), ZONE), '2026-12-04')
})

test('due times account for eastern standard and daylight time', () => {
  assert.equal(dueInstant('2026-12-04', 'opening', ZONE).toISOString(), '2026-12-04T15:30:00.000Z')
  assert.equal(dueInstant('2026-12-04', 'closing', ZONE).toISOString(), '2026-12-05T02:30:00.000Z')
  assert.equal(dueInstant('2026-07-04', 'opening', ZONE).toISOString(), '2026-07-04T14:30:00.000Z')
})

test('weekly tasks land only on their weekday', () => {
  assert.equal(appliesOn({ frequency: 'weekly', weekday: 5 }, '2026-12-04'), true)
  assert.equal(appliesOn({ frequency: 'weekly', weekday: 5 }, '2026-12-03'), false)
  assert.equal(appliesOn({ frequency: 'weekly', weekday: null }, '2026-12-04'), false)
  assert.equal(appliesOn({ frequency: 'opening', weekday: null }, '2026-12-03'), true)
  assert.equal(appliesOn({ frequency: 'nope', weekday: null }, '2026-12-04'), false)
})

test('only open tasks past the due time are overdue', () => {
  const opening = { status: 'pending', serviceDate: '2026-12-04', frequency: 'opening' }
  assert.equal(isOverdue(opening, new Date('2026-12-04T15:29:00.000Z'), ZONE), false)
  assert.equal(isOverdue(opening, new Date('2026-12-04T15:31:00.000Z'), ZONE), true)
  assert.equal(isOverdue({ ...opening, status: 'rejected' }, new Date('2026-12-04T16:00:00.000Z'), ZONE), true)
  assert.equal(isOverdue({ ...opening, status: 'submitted' }, new Date('2026-12-04T18:00:00.000Z'), ZONE), false)
  assert.equal(isOverdue({ ...opening, status: 'approved' }, new Date('2026-12-04T18:00:00.000Z'), ZONE), false)
})

test('calendar helpers reject impossible dates and step across months', () => {
  assert.equal(isISODate('2026-12-04'), true)
  assert.equal(isISODate('2026-02-31'), false)
  assert.equal(isISODate('12-04-2026'), false)
  assert.equal(addDays('2026-12-04', -1), '2026-12-03')
  assert.equal(addDays('2026-12-04', 30), '2027-01-03')
  assert.equal(formatClock('opening'), '10:30 AM')
  assert.equal(formatClock('daily'), '5:00 PM')
  assert.equal(formatClock('closing'), '9:30 PM')
})
