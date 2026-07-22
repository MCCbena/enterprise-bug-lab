export function assignTicket({ queue, agents, activeAssignments }) {
  const eligible = agents.filter((agent) => agent.active && agent.queues.includes(queue))
  if (eligible.length === 0) return { ok: false, reason: 'no_eligible_agent' }

  // Count active assignments across ALL queues for each agent to avoid overloading
  const agentLoads = new Map()
  for (const assignment of activeAssignments) {
    const currentLoad = agentLoads.get(assignment.agentId) ?? 0
    agentLoads.set(assignment.agentId, currentLoad + 1)
  }

  eligible.sort((a, b) => {
    // Get total load across all queues for each agent
    const aLoad = agentLoads.get(a.id) ?? 0
    const bLoad = agentLoads.get(b.id) ?? 0

    // Deterministic tie-breaking by agent ID if loads are equal
    return aLoad - bLoad || a.id.localeCompare(b.id)
  })

  return { ok: true, agentId: eligible[0].id }
}

