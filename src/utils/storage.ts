/** localStorage 封装（导出/备份场景） */

export function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeRaw(key: string, value: string): void {
  localStorage.setItem(key, value)
}

export function removeRaw(key: string): void {
  localStorage.removeItem(key)
}
