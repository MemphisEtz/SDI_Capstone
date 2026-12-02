from collections import OrderedDict


def processWaitlist(requests):
    waiting = OrderedDict()
    assignments = []

    for request in requests:
        action = request["action"]

        if action == "join":
            waiting.setdefault(request["id"], None)
        elif action == "leave":
            waiting.pop(request["id"], None)
        elif action == "open":
            if waiting:
                student_id, _ = waiting.popitem(last=False)
                assignments.append(student_id)
            else:
                assignments.append(None)

    return {"assignments": assignments, "waiting": list(waiting)}