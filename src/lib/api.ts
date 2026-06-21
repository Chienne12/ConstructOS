import { PROJECTS, USERS, type User } from '@/components/constructos/data'

// Mock mapping database relationships (mimics Membership queries in DB)
const MOCK_USER_PROJECTS: Record<string, string[]> = {
  u1: ['p1', 'p2', 'p3', 'p4'],
  u2: ['p1', 'p2', 'p3', 'p4'],
  u3: ['p1', 'p3'],
  u4: ['p1', 'p4'],
  u5: ['p1', 'p2'],
  u6: ['p1', 'p2', 'p3'],
  u7: ['p1', 'p4'],
  u8: ['p1'],
  u9: ['p1', 'p2', 'p3', 'p4'],
}

// Configuration to easily switch between Mock and Real API
const USE_MOCK = true
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

/**
 * Fetch all projects for a specific user.
 * In a real database/API, this would query the Membership model where userId = userId.
 */
export async function getUserProjects(userId: string): Promise<{ id: string; name: string }[]> {
  if (USE_MOCK) {
    // Return mock data after a brief delay to simulate network latency
    await new Promise((resolve) => setTimeout(resolve, 100))
    const projectIds = MOCK_USER_PROJECTS[userId] || []
    return PROJECTS.filter((p) => projectIds.includes(p.id)).map((p) => ({
      id: p.id,
      name: p.name,
    }))
  }

  // Real API integration
  const response = await fetch(`${API_BASE_URL}/users/${userId}/projects`)
  if (!response.ok) {
    throw new Error('Failed to fetch user projects')
  }
  return response.json()
}

/**
 * Fetch all users grouped by their roles.
 */
export async function getUsersGroupedByRole(): Promise<Record<string, User[]>> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 100))
    const byRole: Record<string, User[]> = {
      Super_Admin: [],
      Admin: [],
      Owner: [],
      PM: [],
      Engineer: [],
      Subcontractor: [],
      Accountant: [],
      Viewer: [],
    }
    USERS.forEach((u) => {
      byRole[u.role].push(u)
    })
    return byRole
  }

  // Real API integration
  const response = await fetch(`${API_BASE_URL}/users/grouped-by-role`)
  if (!response.ok) {
    throw new Error('Failed to fetch grouped users')
  }
  return response.json()
}
