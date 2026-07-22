import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const files = []

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!['.git', 'node_modules', 'coverage'].includes(entry.name)) walk(fullPath)
    } else if (/\.(js|json|md|yml|yaml)$/.test(entry.name)) {
      files.push(fullPath)
    }
  }
}

walk(root)

const errors = []
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8')
  if (/\t/.test(text)) errors.push(`${path.relative(root, file)} contains a tab`)
  if (/[ \t]$/m.test(text)) errors.push(`${path.relative(root, file)} contains trailing whitespace`)
  if (!text.endsWith('\n')) errors.push(`${path.relative(root, file)} must end with a newline`)
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}

