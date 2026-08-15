/**
 * All state is in memory, on purpose. The age attestation does not persist
 * across a reload — the door closes behind you — and the demo wallet is
 * play money that resets with the session. Nothing here touches storage.
 */

export const START_BALANCE = 2000 // cents
export const CREATOR_SHARE = 0.8

type Listener = () => void

class Store {
  ageVerified = false
  balance = START_BALANCE
  spent = 0
  owned = new Set<string>()
  private listeners = new Set<Listener>()

  subscribe(fn: Listener) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private emit() {
    this.listeners.forEach((fn) => fn())
  }

  verifyAge() {
    this.ageVerified = true
    this.emit()
  }

  isOwned(id: string) {
    return this.owned.has(id)
  }

  /**
   * Unlock a node. Owned content is free on every return visit —
   * that is the point of per-node entitlements. Returns false only
   * when the wallet can't cover it.
   */
  unlock(id: string, priceCents: number): boolean {
    if (this.owned.has(id)) return true
    if (priceCents > this.balance) return false
    this.balance -= priceCents
    this.spent += priceCents
    this.owned.add(id)
    this.emit()
    return true
  }
}

export const store = new Store()
