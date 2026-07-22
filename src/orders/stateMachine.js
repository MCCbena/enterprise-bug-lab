const TRANSITIONS = {
  created: ['paid', 'canceled'],
  paid: ['packed', 'canceled'],
  packed: ['shipped'],
  shipped: ['delivered'],
}

const TERMINAL = new Set(['canceled', 'delivered', 'refunded'])

export function transitionOrder(order, nextState, clock = () => new Date()) {
  if (TERMINAL.has(order.state)) return { ok: false, reason: 'terminal_state' }
  const allowed = TRANSITIONS[order.state]
  if (!allowed) return { ok: false, reason: 'unknown_state' }
  if (!allowed.includes(nextState)) return { ok: false, reason: 'invalid_transition' }
  order.state = nextState
  order.history.push({ state: nextState, at: clock().toISOString() })
  return { ok: true, order }
}

