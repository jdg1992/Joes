import { SEED_AREAS } from '@/lib/seed-tasks'

export const AREAS = SEED_AREAS

export const FREQUENCIES = [
  { id: 'opening', label: 'Opening' },
  { id: 'daily', label: 'Daily' },
  { id: 'closing', label: 'Closing' },
  { id: 'weekly', label: 'Weekly' },
] as const

export type AreaId = (typeof SEED_AREAS)[number]['id']
export type FrequencyId = (typeof FREQUENCIES)[number]['id']

export function isArea(value: string): value is AreaId {
  return AREAS.some((area) => area.id === value)
}

export function isFrequency(value: string): value is FrequencyId {
  return FREQUENCIES.some((frequency) => frequency.id === value)
}

export function areaLabel(value: string) {
  return AREAS.find((area) => area.id === value)?.label ?? value.replaceAll('_', ' ')
}

export function frequencyLabel(value: string) {
  return FREQUENCIES.find((frequency) => frequency.id === value)?.label ?? 'Task'
}
