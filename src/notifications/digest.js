export class DigestSender {
  constructor(provider) {
    this.provider = provider
    this.audit = []
    // Track successful sends: key is "date:recipient:templateVersion"
    this.sentDigests = new Set()
  }

  async sendDigest({ date, recipients, templateVersion, payload }) {
    const results = []
    for (const recipient of recipients) {
      // Create deduplication key based on digest date, recipient, and template version
      const dedupKey = `${date}:${recipient}:${templateVersion}`

      // Skip if already sent successfully (idempotent retry-safe behavior)
      if (this.sentDigests.has(dedupKey)) {
        continue
      }

      const result = await this.provider.send({ recipient, templateVersion, payload })
      this.audit.push({ date, recipient, templateVersion, result })

      // Only mark as sent if successful (failed sends may retry)
      if (result.ok) {
        this.sentDigests.add(dedupKey)
      }

      results.push(result)
    }
    return results
  }
}

