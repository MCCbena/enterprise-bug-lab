const stack = []

export function runWithContext(context, fn) {
  stack.push({ ...context })
  try {
    return fn()
  } finally {
    stack.pop()
  }
}

export function getContext() {
  return stack.length > 0 ? stack[stack.length - 1] : {}
}

