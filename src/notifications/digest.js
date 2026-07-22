export class DigestSender {
  constructor(provider) {
    this.provider = provider
    this.audit = []
    this.sent = new Set()
  }

  async sendDigest({ date, recipients, templateVersion, payload }) {
    const results = []
    for (const recipient of recipients) {
      const key = `${date}:${recipient}:${templateVersion}`
      if (this.sent.has(key)) {
        results.push({ ok: true, deduplicated: true })
        continue
      }
      const result = await this.provider.send({ recipient, templateVersion, payload })
      this.sent.add(key)
      this.audit.push({ date, recipient, templateVersion, result })
      results.push(result)
    }
    return results
  }
}

