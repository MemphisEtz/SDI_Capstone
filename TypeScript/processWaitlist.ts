type WaitlistRequest =
  | { action: "join"; id: string }
  | { action: "leave"; id: string }
  | { action: "open" };

export function processWaitlist(
  requests: readonly WaitlistRequest[]
): { assignments: (string | null)[]; waiting: string[] } {
  const waiting = new Set<string>();
  const assignments: (string | null)[] = [];

  for (const request of requests) {
    switch (request.action) {
      case "join":
        waiting.add(request.id);
        break;

      case "leave":
        waiting.delete(request.id);
        break;

      case "open": {
        const first = waiting.values().next();
        if (first.done) {
          assignments.push(null);
        } else {
          assignments.push(first.value);
          waiting.delete(first.value);
        }
        break;
      }
    }
  }

  return { assignments, waiting: Array.from(waiting) };
}