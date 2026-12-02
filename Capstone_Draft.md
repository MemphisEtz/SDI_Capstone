# Capstone draft

**Name:** Memphis Etzler  
**Solo or pair:** Solo  
**Repository:** [SDI_Capstone](https://github.com/MemphisEtz/SDI_Capstone)

## 1. The problem and its limits

A course coordinator needs to know who gets the next available seat and who is still waiting. Both programs take the requests for one course and return two ordered lists. `assignments` records one result for each opening, and `waiting` lists the students still in line from first to last.

- **R1.** Start each call with an empty waitlist. Process requests in the order received and treat IDs as case-sensitive.
- **R2.** Add a new student to the end. If a student already in line joins again, keep one entry in its original position.
- **R3.** When a student leaves, remove their ID and preserve everyone else’s order. An absent student's leave request has no effect. A student who rejoins goes to the end.
- **R4.** Give each open seat to the first student waiting and remove that student. If nobody is waiting, record an empty assignment for that opening. A later student must wait for another opening.

**Input limits.** Each call accepts 0 to 1,000 valid requests. A `join` or `leave` request has a student ID of 1 to 20 ASCII letters or digits. An `open` request has no ID. [Problem statement](https://github.com/MemphisEtz/SDI_Capstone/blob/main/Problem_Statement.pdf)

## 2. The candidates and how they were generated

| | Candidate A | Candidate B |
|---|---|---|
| Language or paradigm | Python | TypeScript |
| AI assistant | ChatGPT, model version unrecorded | ChatGPT, model version unrecorded |
| Prompt in repository | [Python/Python-prompt.txt](https://github.com/MemphisEtz/SDI_Capstone/blob/main/Python/Python-prompt.txt) | [TypeScript/TypeScript-prompt.txt](https://github.com/MemphisEtz/SDI_Capstone/blob/main/TypeScript/TypeScript-prompt.txt) |
| Original reply, unchanged code | [Python/processWaitlist.py](https://github.com/MemphisEtz/SDI_Capstone/blob/main/Python/processWaitlist.py) | [TypeScript/processWaitlist.ts](https://github.com/MemphisEtz/SDI_Capstone/blob/main/TypeScript/processWaitlist.ts) |
| Does it run? Command and first test result | Yes. `python3 Python/test_waitlist.py` printed `PASS empty batch: {'assignments': [], 'waiting': []}`. | Yes. `node TypeScript/test_waitlist.ts` on Node 24 printed `PASS empty batch {"assignments":[],"waiting":[]}`. |

Both prompts included R1 through R4, the input limits, and the two required output fields. They left the data structure up to the assistant. Python used an `OrderedDict`, while TypeScript used a `Set`.

## 3. Evaluation table

| Dimension | Candidate A (Python) | Candidate B (TypeScript) | Evidence (what ran and where the output is saved) | Status |
|---|---|---|---|---|
| Types | The function has no type annotations. An empty seat returned `None` and a filled seat returned a string. | The return type explicitly allows `string` or `null` for each assignment. Both appeared at runtime. | Check 3, Types in both output files | Runtime done |
| Memory | Clearing both lists from one result left the second result and the input intact. | Clearing both arrays produced the same outcome. | Check 4, Memory in both output files | Done |
| Evaluation model | After Eli left and rejoined, the queue was Maya, Sam, Eli. | The next two openings went to Maya and Sam in that order, matching Python. | Check 2, Evaluation order in both output files | Done |
| Correctness (each requirement) | R1 passed the empty batch and case-sensitive ID checks. R2 kept Maya first after a duplicate join. R3 moved Eli to the end. R4 assigned each seat once and recorded an empty opening. | Matched Python on the same requests, including 998 duplicate joins followed by two openings. The assignments contained one ID and one `null`. | Checks 1 through 3, Correctness, Evaluation order, and Types in both files | Done for tested inputs |
| Concurrency (where it matters) | Not deciding here. Each call creates its own waitlist and handles one ordered batch. | Not deciding here. Its local set is updated one request at a time, with no shared course queue. | R1 and both original functions in section 2 | Scope finding |
| Verifiability | Reversing the expected winners made the checker report both expected and actual order. | The same reversal triggered the expected assertion error. | Check 5, Verifiability in both output files | Done |

## 4. Evidence so far

The following two commands ran all five checks from the repository root. Each excerpt below comes from the corresponding saved output. [Full Python output](https://github.com/MemphisEtz/SDI_Capstone/blob/main/Python/py_output.txt) · [Full TypeScript output](https://github.com/MemphisEtz/SDI_Capstone/blob/main/TypeScript/ts_output.txt)

```bash
python3 Python/test_waitlist.py > py_output.txt
node TypeScript/test_waitlist.ts > ts_output.txt
```

### Check 1: Correctness at the input limits

**py_output.txt**

```text
PASS empty batch: {'assignments': [], 'waiting': []}
PASS duplicate join and absent leave: {'assignments': ['Maya'], 'waiting': ['Eli']}
PASS case-sensitive IDs: {'assignments': ['A'], 'waiting': ['a']}
PASS 1,000 requests: {'assignments': ['AAAAAAAAAAAAAAAAAAAA', None], 'waiting': []}
```

**ts_output.txt**

```text
PASS empty batch {"assignments":[],"waiting":[]}
PASS duplicate join and absent leave {"assignments":["Maya"],"waiting":["Eli"]}
PASS case-sensitive IDs {"assignments":["A"],"waiting":["a"]}
PASS 1,000 requests {"assignments":["AAAAAAAAAAAAAAAAAAAA",null],"waiting":[]}
```

Both programs handled zero requests, distinguished A from a, and assigned a 20-character ID only once after 998 joins. The 1,000-request case covers one specific pattern at the upper limit.

### Check 2: Leaving and rejoining

**py_output.txt**

```text
PASS after Eli rejoins: {'assignments': [], 'waiting': ['Maya', 'Sam', 'Eli']}
PASS after two openings: {'assignments': ['Maya', 'Sam'], 'waiting': ['Eli']}
```

**ts_output.txt**

```text
PASS after Eli rejoins {"assignments":[],"waiting":["Maya","Sam","Eli"]}
PASS after two openings {"assignments":["Maya","Sam"],"waiting":["Eli"]}
```

Eli moved from the middle to the end after rejoining. Checking both lists caught the detail I cared about in my plan: Sam received the second seat and was also removed from the waitlist.

### Check 3: Types and an empty opening

**py_output.txt**

```text
PASS assignment types: ['NoneType', 'str']
```

**ts_output.txt**

```text
PASS empty assignment === null; filled assignment has type string
```

The test opened a seat before Maya joined and another afterward. The two entries show that the first seat went unfilled and Maya received the second, with a runtime check of each value’s type.

### Check 4: Memory across calls

**py_output.txt**

```text
PASS input preserved; second result: {'assignments': ['Maya'], 'waiting': ['Eli']}
```

**ts_output.txt**

```text
PASS input preserved; second result: {"assignments":["Maya"],"waiting":["Eli"]}
```

Each test called the function twice with the same input, then cleared both lists in the first result. The second result still contained Maya and Eli, and the original requests matched their saved copy.

### Check 5: Can the checker catch the wrong order?

**py_output.txt**

```text
PASS checker caught the deliberate mismatch: deliberately reversed expectation: expected {'assignments': ['Sam', 'Maya'], 'waiting': ['Eli']}, got {'assignments': ['Maya', 'Sam'], 'waiting': ['Eli']}
```

**ts_output.txt**

```text
PASS checker caught reversed expectation [Sam, Maya]; observed order was [Maya, Sam].
```

Both checkers detected the deliberately reversed expected order even though the two names were correct. This verifies the order comparison itself and explains why the caught failure counts as a passing test.

## 5. Labeled gaps

- **Static types.** Before the final analysis, run the TypeScript compiler with strict checking and try a caller that uses an assignment as a string without checking for `null`. Check 3 only measured runtime values.
- **Evidence in the repository.** The published repository listing reviewed for this draft contained both prompts and candidates. Before peer review, add or verify the two test files and their saved outputs on the submitted branch so a classmate can rerun section 4 from a fresh checkout.

## 6. Emerging recommendation

I currently recommend TypeScript for this course waitlist. Both versions passed the same leave-and-rejoin sequence in Check 2. What tips the decision for me is that I can see the possibility of an empty seat in the TypeScript return type before tracing the loop. Check 3 shows exactly when that possibility matters.

The trade-off is that assigning one seat takes more steps to trace in TypeScript. It reads the first set entry, checks whether one exists, and deletes the assigned ID separately. Python’s `popitem(last=False)` retrieves and removes the first entry in one operation. If strict checking lets a caller use an empty assignment as a string without a diagnostic, I would favor Python’s shorter seat-assignment code for this project.

## 7. AI disclosure

- **Assistants.** ChatGPT generated the original Python and TypeScript candidates. OpenAI Codex helped with the evaluation and draft.
- **What I asked.** I requested a function named `processWaitlist` for one school course and gave both candidates the same waitlist rules. The complete prompts are linked in section 2.
- **Changes to the generated code.** Neither candidate needed a repair based on these checks. The reversed expectation in Check 5 was a deliberate change to a test expectation.
- **Other AI help.** Codex helped to write the tests.
