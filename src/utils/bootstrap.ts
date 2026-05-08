import { createMockClients, createMockProjects } from '../mock/data'
import { useClientStore } from '../stores/clientStore'
import { useProjectStore } from '../stores/projectStore'
import { useSettingsStore } from '../stores/settingsStore'

type PersistApi = {
  hasHydrated: () => boolean
  onFinishHydration: (fn: () => void) => () => void
}

function waitPersist(store: { persist: PersistApi }): Promise<void> {
  return new Promise((resolve) => {
    if (store.persist.hasHydrated()) {
      resolve()
      return
    }
    const unsub = store.persist.onFinishHydration(() => {
      unsub()
      resolve()
    })
  })
}

export async function bootstrapApp(): Promise<void> {
  await Promise.all([
    waitPersist(useProjectStore),
    waitPersist(useClientStore),
    waitPersist(useSettingsStore),
  ])

  const { projects } = useProjectStore.getState()
  const { clients } = useClientStore.getState()
  if (projects.length === 0 && clients.length === 0) {
    useClientStore.getState().replaceAll(createMockClients())
    useProjectStore.getState().replaceAll(createMockProjects())
  }
}
