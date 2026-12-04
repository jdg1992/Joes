import { isArea, isFrequency, type AreaId, type FrequencyId } from '@/lib/catalog'

export type TemplateInput = {
  name: string
  area: AreaId
  instructions: string
  frequency: FrequencyId
  weekday: number | null
  assigneeId: string
  active: boolean
}

export function parseTemplateForm(formData: FormData): { ok: true; value: TemplateInput } | { ok: false; error: string } {
  const name = String(formData.get('name') || '').trim()
  const area = String(formData.get('area') || '')
  const instructions = String(formData.get('instructions') || '').trim()
  const frequency = String(formData.get('frequency') || '')
  const weekdayRaw = String(formData.get('weekday') || '')
  const assigneeId = String(formData.get('assigneeId') || '').trim()
  const active = formData.get('active') === 'on'

  if (name.length < 3) return { ok: false, error: 'Name needs at least 3 characters.' }
  if (name.length > 80) return { ok: false, error: 'Keep the name under 80 characters.' }
  if (!isArea(area)) return { ok: false, error: 'Pick an area of the shop.' }
  if (instructions.length < 3) return { ok: false, error: 'Add short instructions for the crew.' }
  if (instructions.length > 2000) return { ok: false, error: 'Keep the instructions under 2000 characters.' }
  if (!isFrequency(frequency)) return { ok: false, error: 'Pick how often this repeats.' }

  let weekday: number | null = null
  if (frequency === 'weekly') {
    weekday = Number(weekdayRaw)
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
      return { ok: false, error: 'Pick the weekday for this task.' }
    }
  }

  return {
    ok: true,
    value: { name, area, instructions, frequency, weekday, assigneeId, active },
  }
}
