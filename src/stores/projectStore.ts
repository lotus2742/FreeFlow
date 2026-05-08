import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Milestone, Project, TimeLog } from '../types'
import { createId } from '../utils/id'

function touch(p: Project): Project {
  return { ...p, updatedAt: new Date().toISOString() }
}

interface ProjectState {
  projects: Project[]
  addProject: (input: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Project
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => void
  archiveProject: (id: string, archived: boolean) => void
  replaceAll: (projects: Project[]) => void

  addMilestone: (projectId: string, m: Omit<Milestone, 'id' | 'projectId'>) => void
  updateMilestone: (projectId: string, milestoneId: string, patch: Partial<Milestone>) => void
  deleteMilestone: (projectId: string, milestoneId: string) => void
  completeMilestone: (projectId: string, milestoneId: string, completedDate: string) => void
  markMilestonePaid: (projectId: string, milestoneId: string, paidAt: string) => void

  addTimeLog: (projectId: string, log: Omit<TimeLog, 'id' | 'projectId'>) => void
  deleteTimeLog: (projectId: string, logId: string) => void

  updateNotes: (projectId: string, notes: string) => void
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],

      addProject: (input) => {
        const id = createId()
        const ts = new Date().toISOString()
        const milestones = input.milestones.map((m) => ({
          ...m,
          id: m.id || createId(),
          projectId: id,
        }))
        const timeLogs = input.timeLogs.map((l) => ({
          ...l,
          id: l.id || createId(),
          projectId: id,
        }))
        const p: Project = {
          ...input,
          id,
          milestones,
          timeLogs,
          createdAt: ts,
          updatedAt: ts,
        }
        set({ projects: [...get().projects, p] })
        return p
      },

      updateProject: (id, patch) =>
        set({
          projects: get().projects.map((p) =>
            p.id === id ? touch({ ...p, ...patch, milestones: patch.milestones ?? p.milestones }) : p,
          ),
        }),

      deleteProject: (id) => set({ projects: get().projects.filter((p) => p.id !== id) }),

      archiveProject: (id, archived) =>
        set({
          projects: get().projects.map((p) => (p.id === id ? touch({ ...p, archived }) : p)),
        }),

      replaceAll: (projects) => set({ projects }),

      addMilestone: (projectId, m) =>
        set({
          projects: get().projects.map((p) => {
            if (p.id !== projectId) return p
            const nm: Milestone = {
              ...m,
              id: createId(),
              projectId,
            }
            return touch({ ...p, milestones: [...p.milestones, nm] })
          }),
        }),

      updateMilestone: (projectId, milestoneId, patch) =>
        set({
          projects: get().projects.map((p) => {
            if (p.id !== projectId) return p
            return touch({
              ...p,
              milestones: p.milestones.map((m) => (m.id === milestoneId ? { ...m, ...patch } : m)),
            })
          }),
        }),

      deleteMilestone: (projectId, milestoneId) =>
        set({
          projects: get().projects.map((p) => {
            if (p.id !== projectId) return p
            return touch({
              ...p,
              milestones: p.milestones.filter((m) => m.id !== milestoneId),
            })
          }),
        }),

      completeMilestone: (projectId, milestoneId, completedDate) =>
        set({
          projects: get().projects.map((p) => {
            if (p.id !== projectId) return p
            return touch({
              ...p,
              milestones: p.milestones.map((m) =>
                m.id === milestoneId
                  ? { ...m, status: 'completed', completedDate, paidAt: m.paidAt }
                  : m,
              ),
            })
          }),
        }),

      markMilestonePaid: (projectId, milestoneId, paidAt) =>
        set({
          projects: get().projects.map((p) => {
            if (p.id !== projectId) return p
            return touch({
              ...p,
              milestones: p.milestones.map((m) => (m.id === milestoneId ? { ...m, paidAt } : m)),
            })
          }),
        }),

      addTimeLog: (projectId, log) =>
        set({
          projects: get().projects.map((p) => {
            if (p.id !== projectId) return p
            const row: TimeLog = { ...log, id: createId(), projectId }
            return touch({ ...p, timeLogs: [row, ...p.timeLogs] })
          }),
        }),

      deleteTimeLog: (projectId, logId) =>
        set({
          projects: get().projects.map((p) => {
            if (p.id !== projectId) return p
            return touch({ ...p, timeLogs: p.timeLogs.filter((l) => l.id !== logId) })
          }),
        }),

      updateNotes: (projectId, notes) =>
        set({
          projects: get().projects.map((p) => (p.id === projectId ? touch({ ...p, notes }) : p)),
        }),
    }),
    {
      name: 'freeflow-projects',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ projects: s.projects }),
    },
  ),
)
