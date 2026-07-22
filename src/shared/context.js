let currentContext = {}

export function runWithContext(context, fn) {
  currentContext = { ...context }
  const result = fn()
  currentContext = {}
  return result
}

export function getContext() {
  return currentContext
}

