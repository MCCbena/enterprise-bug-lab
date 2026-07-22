let currentContext = {}

export function runWithContext(context, fn) {
  // Save previous context to support nesting
  const prevContext = currentContext
  try {
    // Set new context (shallow copy to avoid exposing mutable object directly)
    currentContext = { ...context }
    return fn()
  } finally {
    // Always restore previous context, even if callback throws
    currentContext = prevContext
  }
}

export function getContext() {
  // Return a shallow copy to avoid exposing mutable context directly
  return { ...currentContext }
}

