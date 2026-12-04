export const AREAS = [
  { id: 'kitchen', label: 'Kitchen', short: 'Kitchen' },
  { id: 'front_of_house', label: 'Front of house', short: 'Front' },
  { id: 'restrooms', label: 'Restrooms', short: 'Restrooms' },
  { id: 'bar', label: 'Bar', short: 'Bar' },
] as const

export const FREQUENCIES = [
  { id: 'opening', label: 'Opening' },
  { id: 'daily', label: 'Daily' },
  { id: 'closing', label: 'Closing' },
  { id: 'weekly', label: 'Weekly' },
] as const

export type AreaId = (typeof AREAS)[number]['id']
export type FrequencyId = (typeof FREQUENCIES)[number]['id']

export function isArea(value: string): value is AreaId {
  return AREAS.some((area) => area.id === value)
}

export function isFrequency(value: string): value is FrequencyId {
  return FREQUENCIES.some((frequency) => frequency.id === value)
}

export function areaLabel(value: string) {
  return AREAS.find((area) => area.id === value)?.label ?? 'Area'
}

export function frequencyLabel(value: string) {
  return FREQUENCIES.find((frequency) => frequency.id === value)?.label ?? 'Task'
}
