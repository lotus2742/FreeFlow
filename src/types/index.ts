export type ProjectStatus = 'pending' | 'active' | 'paused' | 'completed'

export type MilestoneStatus = 'pending' | 'active' | 'review' | 'completed'

export type PaymentType = 'full' | 'milestone'

export interface Milestone {
  id: string
  projectId: string
  name: string
  amount: number
  expectedDate: string
  completedDate: string | null
  /** 收款到账日期；null 表示未到账 */
  paidAt: string | null
  status: MilestoneStatus
  description?: string
}

export interface TimeLog {
  id: string
  projectId: string
  date: string
  hours: number
  description: string
}

export interface Project {
  id: string
  name: string
  description: string
  clientId: string
  techStack: string[]
  totalAmount: number
  paymentType: PaymentType
  status: ProjectStatus
  startDate: string
  deadline: string
  estimatedHours: number
  color: string
  milestones: Milestone[]
  timeLogs: TimeLog[]
  notes: string
  archived: boolean
  createdAt: string
  updatedAt: string
}

export interface Client {
  id: string
  name: string
  contact: string
  phone: string
  email: string
  source: string
  sourceId: string
  notes: string
  archived: boolean
  createdAt: string
}

export interface MilestoneTemplate {
  name: string
  percentage: number
}

export interface Settings {
  userName: string
  techStack: string[]
  dailyRate: number
  hourlyRate: number
  defaultMilestones: MilestoneTemplate[]
}
