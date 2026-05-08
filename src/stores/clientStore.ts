import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Client } from '../types'
import { createId } from '../utils/id'

interface ClientState {
  clients: Client[]
  addClient: (c: Omit<Client, 'id' | 'createdAt' | 'archived'> & Partial<Pick<Client, 'archived'>>) => Client
  updateClient: (id: string, patch: Partial<Client>) => void
  deleteClient: (id: string) => void
  archiveClient: (id: string, archived: boolean) => void
  replaceAll: (clients: Client[]) => void
}

export const useClientStore = create<ClientState>()(
  persist(
    (set, get) => ({
      clients: [],
      addClient: (input) => {
        const c: Client = {
          id: createId(),
          archived: input.archived ?? false,
          createdAt: new Date().toISOString(),
          name: input.name,
          contact: input.contact,
          phone: input.phone,
          email: input.email,
          source: input.source,
          sourceId: input.sourceId,
          notes: input.notes,
        }
        set({ clients: [...get().clients, c] })
        return c
      },
      updateClient: (id, patch) =>
        set({
          clients: get().clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }),
      deleteClient: (id) => set({ clients: get().clients.filter((c) => c.id !== id) }),
      archiveClient: (id, archived) =>
        set({
          clients: get().clients.map((c) => (c.id === id ? { ...c, archived } : c)),
        }),
      replaceAll: (clients) => set({ clients }),
    }),
    {
      name: 'freeflow-clients',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ clients: s.clients }),
    },
  ),
)
