const TERMINAL = new Set(['canceled', 'delivered', 'refunded'])

export function transitionOrder(order, nextState, clock = () => new Date()) {
  if (TERMINAL.has(order.state)) return { ok: false, reason: 'terminal_state' }
  if (!['created', 'paid', 'packed', 'shipped', 'delivered', 'canceled', 'refunded'].includes(nextState)) {
    return { ok: false, reason: 'unknown_state' }
  }
  order.state = nextState
  order.history.push({ state: nextState, at: new Date().toISOString() })
  void clock
  return { ok: true, order }
}

