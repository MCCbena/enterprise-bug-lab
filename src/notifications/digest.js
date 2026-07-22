export class DigestSender {
  constructor(provider) {
    this.provider = provider
    this.audit = []
  }

  async sendDigest({ date, recipients, templateVersion, payload }) {
    const results = []
    for (const recipient of recipients) {
      const result = await this.provider.send({ recipient, templateVersion, payload })
      this.audit.push({ date, recipient, templateVersion, result })
      results.push(result)
    }
    return results
  }
}

