from copy import deepcopy
from processWaitlist import processWaitlist


def join(student):
    return {"action": "join", "id": student}


def leave(student):
    return {"action": "leave", "id": student}


seat = {"action": "open"}


def check(label, requests, assignments, waiting):
    expected = {"assignments": assignments, "waiting": waiting}
    actual = processWaitlist(requests)
    if actual != expected:
        raise AssertionError(f"{label}: expected {expected}, got {actual}")
    print(f"PASS {label}: {actual}")


print("Run from the repository root: python3 Python/test_waitlist.py")
print("\nCorrectness")
check("empty batch", [], [], [])
check("duplicate join and absent leave",
      [join("Maya"), join("Eli"), join("Maya"), leave("Sam"), seat],
      ["Maya"], ["Eli"])
check("case-sensitive IDs", [join("A"), join("a"), seat], ["A"], ["a"])
long_id = "A" * 20
check("1,000 requests", [join(long_id)] * 998 + [seat, seat], [long_id, None], [])
print("Maya kept her original position after joining twice. At the input limit, "
      "998 joins by one student produced one assignment and one empty opening.")

print("\nEvaluation order")
line = [join("Maya"), join("Eli"), join("Sam"), leave("Eli"), join("Eli")]
check("after Eli rejoins", line, [], ["Maya", "Sam", "Eli"])
check("after two openings", line + [seat, seat], ["Maya", "Sam"], ["Eli"])
print("Leaving and rejoining moved Eli behind Sam, so Maya and Sam received the two seats.")

print("\nTypes")
values = processWaitlist([seat, join("Maya"), seat])["assignments"]
if not (len(values) == 2 and values[0] is None and type(values[1]) is str):
    raise AssertionError(f"Unexpected assignment types: {values}")
print("PASS assignment types:", [type(value).__name__ for value in values])
print("The first opening produced None and the filled opening produced a string. "
      "This checks the actual values returned by Python.")

print("\nMemory")
requests = [join("Maya"), seat, join("Eli")]
original = deepcopy(requests)
first = processWaitlist(requests)
second = processWaitlist(requests)
first["assignments"].clear()
first["waiting"].clear()
if requests != original or second != {"assignments": ["Maya"], "waiting": ["Eli"]}:
    raise AssertionError(f"State changed: requests={requests}, second={second}")
print("PASS input preserved; second result:", second)
print("Clearing both lists in the first result left the second result and the original requests intact.")

print("\nVerifiability")
try:
    check("deliberately reversed expectation", line + [seat, seat], ["Sam", "Maya"], ["Eli"])
except AssertionError as error:
    print("PASS checker caught the deliberate mismatch:", error)
else:
    raise AssertionError("Checker accepted the reversed assignment order")
print("Reversing only the expected seat order triggered a failure that printed both results.")

print("\nConcurrency")
print("Concurrency is outside this problem because each call handles one course's requests "
      "in the supplied order and creates its own waitlist.")

