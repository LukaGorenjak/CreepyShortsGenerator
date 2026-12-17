# Verbalized Sampling & Anti-Cliché Ideation Protocol

Adapted from **Verbalized Sampling** (Zhang et al., arXiv:2510.01171) to eliminate LLM mode collapse and generate genuinely weird, memorable, creepier horror dilemmas.

## Step 1: Generate a 5-Option Low-Probability Distribution (`p < 0.15`)
Before committing to a premise, output **5 wildly different 3-part horror concepts**, each tagged with an estimated typicality probability `p < 0.15` (forcing the model out of the generic "center" of its training distribution):

```markdown
1. [p=0.11] <Hyper-specific mundane setting + bizarre concrete rule/prop + twisted dilemma>
2. [p=0.09] <Different setting + different psychological mechanism>
3. [p=0.07] <Absurd bureaucratic/domestic horror + physical claustrophobia>
4. [p=0.06] <Modern tech/device paradox + uncanny human mimicry>
5. [p=0.04] <Wildest, most unsettling surreal-mundane premise>
```

### What Makes a Premise Score High on Creepiness + Adrenaline?
- **Concrete Mundane Anchor:** Exact time (`2:43 a.m.`, `4:11 a.m.`), exact number (`Unit 4B`, `Route 00`, `Booth 6`, `Aisle 9`), exact physical object (brass tape measure, bus stop button, baby monitor, receipt printer, apartment intercom).
- **Absurd Logical Trap:** A rule that sounds eerily reasonable at first—until following it traps you tighter.
- **Unmistakable Visual Hook (0–3s):** Can a viewer immediately *see* what is wrong in a single frame with sound muted?

## Step 2: Banned AI Horror Cliché Filter (Auto-Reject & Rewrite)
Never allow these tired LLM defaults in premises or scripts:
- ❌ *"A dark figure stood in the corner / shadows."* → Replace with a hyper-specific wrong action (*"A man in wet dress shoes is measuring the gap under your door with a yellow ruler."*).
- ❌ *"Suddenly, everything went dead silent."* → Show silence through a concrete stopped sound (*"The fridge hum dies mid-cycle. Your kettle keeps whistling with the plug in your hand."*).
- ❌ *"A chill ran down my spine / my blood ran cold."* → Show physical reaction or telemetry (*"Your watch buzzes: 154 BPM. You haven't moved."*).
- ❌ *"I turned around and it was right behind me."* (as an unearned random scare) → Earn it via reflection mismatch, delay, or broken rule logic.
- ❌ *"It was all a dream / hallucination / I was dead the whole time."* → Cheap cop-out; breaks rewatch value.
- ❌ *"I'm going to kill you / you're next!"* → Amateur villain talk; replace with polite, mundane subtext.
