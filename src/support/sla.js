export function elapsedSlaMs(ticket, now) {
  return now.getTime() - new Date(ticket.createdAt).getTime()
}

