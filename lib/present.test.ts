import assert from 'node:assert/strict'
import test from 'node:test'
import { sortChecklist, summarize } from './present'

test('day counts partition the list and still report the four review numbers', () => {
  const summary = summarize([
    { status: 'approved', overdue: false },
    { status: 'submitted', overdue: false },
    { status: 'pending', overdue: true },
    { status: 'pending', overdue: false },
    { status: 'rejected', overdue: true },
    { status: 'rejected', overdue: false },
  ])
  assert.equal(summary.total, 6)
  assert.equal(summary.approved, 1)
  assert.equal(summary.pendingReview, 1)
  assert.equal(summary.done, 2)
  assert.equal(summary.overdue, 2)
  assert.equal(summary.needsRedo, 2)
  assert.equal(summary.stillOpen, 2)
  assert.equal(summary.stillOpen + summary.overdue + summary.pendingReview + summary.approved, summary.total)
})

test('checklist sort puts redo and overdue work first', () => {
  const sorted = sortChecklist([
    { name: 'Floors', status: 'approved', overdue: false, frequency: 'closing' },
    { name: 'Hood', status: 'pending', overdue: false, frequency: 'weekly' },
    { name: 'Fryer', status: 'pending', overdue: true, frequency: 'closing' },
    { name: 'Line', status: 'rejected', overdue: false, frequency: 'opening' },
    { name: 'Oven', status: 'rejected', overdue: true, frequency: 'opening' },
    { name: 'Mixer', status: 'submitted', overdue: false, frequency: 'opening' },
    { name: 'Walk-in', status: 'pending', overdue: true, frequency: 'opening' },
  ])
  assert.deepEqual(
    sorted.map((item) => item.name),
    ['Oven', 'Line', 'Walk-in', 'Fryer', 'Hood', 'Mixer', 'Floors'],
  )
})
