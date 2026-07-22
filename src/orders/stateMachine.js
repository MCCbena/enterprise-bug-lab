const TERMINAL = new Set(['canceled', 'delivered', 'refunded'])

// Explicit transition table for valid transitions
const TRANSITION_TABLE = {
  created: ['paid', 'canceled'],
  paid: ['packed', 'canceled'],
  packed: ['shipped', 'delivered', 'refunded'],
  shipped: ['delivered', 'refunded'],
  delivered: [],
  canceled: [],
  refunded: [],
}

export function transitionOrder(order, nextState, clock = () => new Date()) {
  // Preserve existing terminal states - cannot leave them
  if (TERMINAL.has(order.state)) return { ok: false, reason: 'terminal_state' }

  const allowedNextStates = TRANSITION_TABLE[order.state]
  if (!allowedNextStates.includes(nextState)) {
    return { ok: false, reason: 'invalid_transition' }
  }

  // Update state and history with injected clock
  order.state = nextState
  order.history.push({ state: nextState, at: clock().toISOString() })
  return { ok: true, order }
}

