export function assignTicket({ queue, agents, activeAssignments }) {
  const eligible = agents.filter((agent) => agent.active && agent.queues.includes(queue))
  if (eligible.length === 0) return { ok: false, reason: 'no_eligible_agent' }
  eligible.sort((a, b) => {
    // Count active assignments across ALL queues, not just the target queue
    const aLoad = activeAssignments.filter((item) => item.agentId === a.id).length
    const bLoad = activeAssignments.filter((item) => item.agentId === b.id).length
    return aLoad - bLoad || a.id.localeCompare(b.id)
  })
  return { ok: true, agentId: eligible[0].id }
}

