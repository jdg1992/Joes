/**
 * Example cleaning list for Brooklyn Joes Pizza.
 *
 * This is the only file to edit when the real task list arrives.
 * Then run `npm run db:reset`. Reset deletes the current checklists and loads this file again.
 *
 * Most of the examples are front of house. Two kitchen jobs are at the bottom so the shape is clear.
 *
 * Areas the crew can pick are `SEED_AREAS`. Add a row there if a task needs a new area.
 *
 * Each task:
 * - id: unique short name. Use lowercase letters, numbers, and underscores. Keep an id stable once people have used that task, or its history will split.
 * - name: what shows on the phone
 * - area: an id from SEED_AREAS
 * - instructions: how to do the job
 * - frequency: "opening", "daily", "closing", or "weekly"
 * - weekday: only for weekly tasks. 0 Sunday, 1 Monday, 2 Tuesday, 3 Wednesday, 4 Thursday, 5 Friday, 6 Saturday
 * - assignee: "jordan", "sam", or leave it off so anyone on shift can do it
 * - proofLabel: optional short line on yesterday's sample photo
 * - sampleNote: optional note on yesterday's sample completion
 */

export const SEED_AREAS = [
  { id: 'dining', label: 'Dining room', short: 'Dining' },
  { id: 'front_counter', label: 'Front counter', short: 'Counter' },
  { id: 'drink_station', label: 'Drink station', short: 'Drinks' },
  { id: 'condiments', label: 'Condiment area', short: 'Condiments' },
  { id: 'entry', label: 'Windows and entry', short: 'Entry' },
  { id: 'display', label: 'Display and menus', short: 'Display' },
  { id: 'restrooms', label: 'Restrooms', short: 'Restrooms' },
  { id: 'floors', label: 'Floors', short: 'Floors' },
  { id: 'back_area', label: 'Trash and back', short: 'Back' },
  { id: 'pizza_oven', label: 'Pizza oven', short: 'Oven' },
  { id: 'kitchen', label: 'Kitchen', short: 'Kitchen' },
] as const

export type SeedAreaId = (typeof SEED_AREAS)[number]['id']
export type SeedFrequency = 'opening' | 'daily' | 'closing' | 'weekly'
export type SeedAssignee = 'jordan' | 'sam'

export type SeedTask = {
  id: string
  name: string
  area: SeedAreaId
  instructions: string
  frequency: SeedFrequency
  weekday?: number
  assignee?: SeedAssignee
  proofLabel?: string
  sampleNote?: string
}

export const SEED_TASKS: SeedTask[] = [
  {
    id: 'task_counter',
    name: 'Wipe the front counter, register, and card reader',
    area: 'front_counter',
    frequency: 'opening',
    assignee: 'jordan',
    instructions:
      'Wipe the counter, the register, and the card reader. Clear receipts and check that the pickup shelf is empty.',
    proofLabel: 'Counter and register wiped',
    sampleNote: 'Card reader was sticky. Wiped it twice and cleared the receipt pile.',
  },
  {
    id: 'task_drinks',
    name: 'Clean the soda and drink station',
    area: 'drink_station',
    frequency: 'opening',
    assignee: 'sam',
    instructions:
      'Wipe the soda machine, the ice lever, and the cup counter. Restock lids, straws, and cups. Empty the drip tray.',
    proofLabel: 'Drink station cleaned',
    sampleNote: 'Drip tray was full. Wiped the nozzles and restocked large cups.',
  },
  {
    id: 'task_tables',
    name: 'Wipe tables, booths, and chair rails',
    area: 'dining',
    frequency: 'opening',
    instructions:
      'Wipe every table top, booth seat, and chair rail. Check under the tables for crumbs and straighten the chairs.',
    proofLabel: 'Tables and booths wiped',
    sampleNote: 'Booth by the window had sauce on the rail. Chairs are pushed in.',
  },
  {
    id: 'task_condiments',
    name: 'Fill and wipe the condiment station',
    area: 'condiments',
    frequency: 'opening',
    assignee: 'sam',
    instructions:
      'Wipe the caddies and the shelf. Refill cheese, pepper, and napkins. Throw out any crusty shakers.',
    proofLabel: 'Condiment station filled',
    sampleNote: 'Cheese shakers were low. Wiped the shelf and replaced two sticky lids.',
  },
  {
    id: 'task_restrooms',
    name: 'Clean both restrooms',
    area: 'restrooms',
    frequency: 'daily',
    instructions: 'Restock soap and paper, wipe sinks, mirrors, and seats, mop the floors, and empty the bins.',
    proofLabel: 'Restrooms restocked',
    sampleNote: 'Paper towels were low. Restocked both rooms and mopped.',
  },
  {
    id: 'task_entry',
    name: 'Wipe the entry glass, windows, and door handles',
    area: 'entry',
    frequency: 'daily',
    instructions: 'Clean the front door glass, the dining windows, and every door handle customers touch.',
    proofLabel: 'Entry glass wiped',
    sampleNote: 'Fingerprints on the front door. Handles and the window by the booths are clean.',
  },
  {
    id: 'task_display',
    name: 'Wipe display cases and menu boards',
    area: 'display',
    frequency: 'closing',
    instructions: 'Wipe the display-case glass inside and out, and dust the menu boards above the counter.',
    proofLabel: 'Cases and menus wiped',
    sampleNote: 'Smudges along the bottom of the case. Menu boards dusted.',
  },
  {
    id: 'task_floors',
    name: 'Sweep and mop the dining room and entry',
    area: 'floors',
    frequency: 'closing',
    instructions: 'Move chairs, sweep from the booths to the door, then mop the dining room and the entry.',
    proofLabel: 'Dining room mopped',
    sampleNote: 'Crumbs under the window booth. Swept, then mopped out through the entry.',
  },
  {
    id: 'task_trash',
    name: 'Empty front trash and check the dumpster',
    area: 'back_area',
    frequency: 'closing',
    assignee: 'sam',
    instructions:
      'Empty the dining and restroom cans, tie the bags, wipe the lids, and take them to the dumpster. Close the gate.',
    proofLabel: 'Trash run done',
    sampleNote: 'Dumpster lid was open. Bags are in and the gate is shut.',
  },
  {
    id: 'task_oven',
    name: 'Scrape and clean the oven decks',
    area: 'pizza_oven',
    frequency: 'closing',
    assignee: 'jordan',
    instructions: 'Scrape burnt cheese off the decks, brush them out, and wipe the door, the lip, and the landing.',
    proofLabel: 'Oven decks scraped',
    sampleNote: 'Scraped the decks and brushed out the corners. Door is clean.',
  },
  {
    id: 'task_hood',
    name: 'Deep-clean the hood and filters',
    area: 'kitchen',
    frequency: 'weekly',
    weekday: 5,
    assignee: 'jordan',
    instructions:
      'Pull the filters, soak and scrub them, wipe the hood interior, and set the filters back square. This is the Friday job.',
    proofLabel: 'Hood filters scrubbed',
    sampleNote: 'Filters soaked and the hood lip wiped.',
  },
]
