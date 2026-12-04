export type Role = 'manager' | 'staff'
export type Status = 'pending' | 'submitted' | 'approved' | 'rejected'

export type ActionState = {
  error?: string
  message?: string
}

export type DecoratedItem = {
  id: string
  templateId: string
  serviceDate: string
  name: string
  area: string
  instructions: string
  frequency: string
  assigneeId: string | null
  status: Status
  note: string | null
  photoKey: string | null
  photoUrl: string | null
  completedAt: number | null
  completedById: string | null
  reviewComment: string | null
  reviewedAt: number | null
  reviewedById: string | null
  overdue: boolean
  assigneeName: string | null
  completedByName: string | null
  reviewedByName: string | null
  photoSrc: string | null
}

export type ActivityEvent = {
  id: string
  action: string
  comment: string | null
  createdAt: number
  actorName: string
  photoSrc: string | null
}

export type TeamMember = {
  id: string
  name: string
  role: Role
}

export type LoginHint = {
  email: string
  name: string
  role: Role
  password: string
}

export type LoginTap = {
  email: string
  name: string
  role: Role
}
