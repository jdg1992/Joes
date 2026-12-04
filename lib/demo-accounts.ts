import type { Role } from '@/lib/types'

/**
 * Public demo sign-ins so the app can be tried immediately.
 * Change these passwords in the app (Account) before real use.
 * The sign-in page stops showing a password once it no longer matches.
 */
export const DEMO_ACCOUNTS: {
  id: string
  email: string
  name: string
  role: Role
  password: string
}[] = [
  {
    id: 'user_maya',
    email: 'maya@brooklynjoes.demo',
    name: 'Maya Alvarez',
    role: 'manager',
    password: 'manager-demo',
  },
  {
    id: 'user_jordan',
    email: 'jordan@brooklynjoes.demo',
    name: 'Jordan Blake',
    role: 'staff',
    password: 'staff-demo',
  },
  {
    id: 'user_sam',
    email: 'sam@brooklynjoes.demo',
    name: 'Sam Okonkwo',
    role: 'staff',
    password: 'staff-demo',
  },
]
