# Per-Series Lore Wiki & 3-Pass Script Doctor Protocol

Adapted from **Writer's Wiki** (`Creative-writing-skill`) and **Continuity Engine / Named Revision Passes** (`story-skills`) so multi-part 3-minute series stay airtight and sharp.

## 1. Per-Series Lore & Continuity Sheet (`stories/<story_id>/lore_wiki.md`)
Create and update this compact sheet for every 3-part series before writing Part 2 or Part 3:

```markdown
# Series Lore & Continuity Wiki — <SERIES TITLE>

---
storyId: <slug>
parts: 3
clockStart: "02:14:00"
locationAnchor: "<Exact place / number>"
endingContract: "Part 1: cliffhanger | Part 2: cliffhanger | Part 3: recontextualization twist / loop"
---

## Cast & Voice Signatures
- **Narrator:** <Tone & cadence>
- **Antagonist:** <Polite/uncanny verbal tic, physical tell, exact clothing & prop>

## Survival Rules (Exact Wording & Status)
- **Rule 1:** "<Exact text>" — Introduced: Part 1 | Broken/Inverted: Part 2/3
- **Rule 2:** "<Exact text>" — Introduced: Part 2 | Broken/Inverted: Part 3

## Planted Props & Payoffs
- `<Prop 1>`: Planted in Part 1 Beat X -> Pays off in Part 2/3 Beat Y
- `<Prop 2>`: Planted in Part 1 Beat X -> Recontextualizes twist in Part 3 Beat 18

## Cross-Part State Tracker (Never Contradict!)
| Part | End Clock | Protagonist Position | Held Object | Threat Position | Open Cliffhanger Question |
|---|---|---|---|---|---|
| Part 1 | 02:15:00 | ... | ... | ... | ... |
| Part 2 | 02:16:00 | ... | ... | ... | ... |
| Part 3 | 02:17:00 | ... | ... | ... | Resolved / Looped |
```

---

## 2. Mandatory 3-Pass Script Doctor (Run Before Compiling JSON!)
Never send a first draft straight into `04_script.json`. Run these **3 named revision passes** in order:

### Pass 1 — Tension, Value Turns & Breathing Delay
- Does Part 1 hook within **0–3 seconds** with zero setup bloat?
- Does each 60s part contain **at least 2 clear value turns** (not a flat plateau)?
- Are there **deliberate breathing/delay beats** where dread builds slowly before snapping—rather than exhausting nonstop chaos?
- Does Part 2 contain a genuine **False Relief Dip** before pulling the rug out?

### Pass 2 — Subtext, Cliché Kill & Staccato Cadence
- Run the **Banned AI Cliché Filter**: replace every generic horror phrase with a hyper-specific mundane sensory detail.
- Run the **Cover-the-Names Test** on all antagonist dialogue: rewrite any on-the-nose threats into polite, eerie subtext.
- Check sentence compression: are lines **`≤ 14 words`**, crisp for uppercase karaoke captions, and getting punchier toward each cliffhanger?

### Pass 3 — Continuity & Cliffhanger Snap Audit
- Cross-check all timestamps, rule wording, prop locations, and character positions against `lore_wiki.md` across Parts 1 → 2 → 3.
- Verify **Part 1 & Part 2 end on razor-sharp unresolved cliffhangers** that force viewers to click the next part.
- Verify **Part 3's final 6 seconds recontextualize Part 1, Beat 1** (or seamlessly loop grammatically into it) with **zero gore / zero self-harm**.
