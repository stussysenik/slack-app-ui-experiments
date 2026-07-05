---
theme: seriph
background: ''
title: How I'd Work With You
info: |
  ## A walkthrough of how I'd approach your problems and build on your foundation.
  Replace the [ placeholders ] with your specifics before presenting.
class: text-center
transition: slide-left
mdc: true
---

# How I'd Work With You

A walkthrough of how I'd approach your problems — and build **on top of** what you've already built

<div class="pt-8 opacity-70 text-sm">
  [ Your Name ] · [ Role you're going for ] · [ Date ]
</div>

<!--
Speaker notes:
- Set the tone: you're not here to rip-and-replace. You're here to extend.
- One sentence on why you're excited about THIS product specifically.
-->

---
layout: statement
---

## The honest starting point

You already have a **complex, working foundation**.

I don't see that as a wall. I see it as a head start.

<!--
This disarms the "competitors have more done" anxiety.
Reframe: their complexity is the asset I get to build on, not compete with.
-->

---
layout: two-cols
class: px-6
---

## The wrong instinct

<v-clicks>

- "It's complex, let me rebuild it cleaner"
- Greenfield rewrite from scratch
- Months before anything ships
- Throws away hard-won domain knowledge
- High risk, late value

</v-clicks>

::right::

## How I actually work

<v-clicks>

- Read the foundation, respect why it exists
- **Extend** the existing architecture
- Ship a real improvement in week 1
- Keep the domain knowledge that's baked in
- Low risk, early and compounding value

</v-clicks>

<!--
Core thesis lives here. Brownfield-by-choice, not by accident.
-->

---

## My first two weeks: learn before I touch

<v-clicks depth="2">

- **Days 1–3 — Map it**
  - Read the code paths that matter, run the product as a user
  - Write down what I don't understand yet (and ask)
- **Days 4–7 — Find the seams**
  - Where does the architecture *want* to be extended?
  - What's load-bearing vs. incidental?
- **Days 8–14 — Ship something small and real**
  - One visible improvement that proves I understand the system

</v-clicks>

<!--
Concrete, time-boxed, low-ego. Shows you de-risk yourself early.
-->

---
layout: section
---

# The problem, the way I'd work it

---
layout: default
---

## The problem you've set

> [ Paste the actual problem / prompt / product challenge here ]

<div class="mt-6"></div>

How I'd break it down:

<v-clicks>

1. **What's the real job?** — the outcome the user actually needs
2. **What already solves part of it?** — reuse before building
3. **What's the smallest thing that proves the approach?**
4. **What does "done" look like** — and how do we measure it?

</v-clicks>

<!--
Replace the blockquote with their real problem statement.
This slide shows your decomposition reflex.
-->

---
layout: two-cols
class: px-6
---

## My approach

<v-clicks>

- Start from **their** primitives, not mine
- Smallest end-to-end slice first
- Instrument it so we can see if it works
- Iterate on evidence, not opinion

</v-clicks>

::right::

## What I'd build first

<v-clicks>

- One Slack surface, end-to-end: event → LLM → Block Kit reply
- Structured output validated before it ever hits Slack
- Every run traced, so we can see *why* it did what it did

</v-clicks>

<!--
Specific, believable first deliverable for an LLM-powered Slack app.
-->

---
layout: section
---

# The stack I'd reach for

LangChain · LangSmith · Pydantic · Zod

<!--
This is the technical heart of the pitch. Make it concrete.
-->

---

## How the pieces fit

```mermaid {scale: 0.62}
flowchart LR
    A[Slack event] --> B[LangChain<br/>orchestration]
    B --> C[Claude<br/>claude-opus-4-8]
    C --> D{Structured output}
    D -->|Python| E[Pydantic<br/>validate + parse]
    D -->|JS/TS| F[Zod<br/>validate + parse]
    E --> G[Slack Block Kit reply]
    F --> G
    B -.traces.-> H[(LangSmith)]
    C -.traces.-> H
```

<v-click>

The schema is the contract. The trace is the truth. The LLM is swappable.

</v-click>

<!--
One picture for the whole architecture. The v-click line is the thesis.
-->

---

## Why this is *fast* for Slack experiences

<div class="grid grid-cols-2 gap-4 mt-2">

<div v-click class="p-4 rounded border border-gray-400">

### LangChain
Don't hand-roll prompt plumbing, tool calls, retries. Compose chains/agents and move on to the actual UX.

</div>

<div v-click class="p-4 rounded border border-gray-400">

### LangSmith
Every run traced + replayable. Debug a bad reply in seconds, build eval sets so "better" is measured, not guessed.

</div>

<div v-click class="p-4 rounded border border-gray-400">

### Pydantic / Zod
The model's output is a typed contract. Invalid → caught before it reaches Slack. No malformed Block Kit in front of users.

</div>

<div v-click class="p-4 rounded border border-gray-400">

### Block Kit
Schemas map cleanly to Slack's block JSON — so a validated object *is* a renderable message.

</div>

</div>

---

## Zod: the output contract in TS

```ts {all|3-9|11-18|all}
import { z } from "zod";
import { ChatAnthropic } from "@langchain/anthropic";

// The shape Slack needs — and the shape the model must return
const SlackReply = z.object({
  summary: z.string().max(280),
  blocks: z.array(z.object({
    type: z.enum(["section", "divider", "actions"]),
    text: z.string().optional(),
  })),
  urgency: z.enum(["low", "medium", "high"]),
});

const model = new ChatAnthropic({ model: "claude-opus-4-8" })
  .withStructuredOutput(SlackReply); // ← invalid output never escapes

const reply = await model.invoke(slackThread);
// reply is fully typed; post reply.blocks straight to Slack
```

<!--
Show, don't tell. The .withStructuredOutput line is the whole point.
-->

---

## Pydantic: the same contract in Python

```python {all|4-8|10-14|all}
from langchain_anthropic import ChatAnthropic
from pydantic import BaseModel, Field

class SlackReply(BaseModel):
    summary: str = Field(max_length=280)
    blocks: list[dict]
    urgency: Literal["low", "medium", "high"]

model = ChatAnthropic(model="claude-opus-4-8")
structured = model.with_structured_output(SlackReply)

reply = structured.invoke(slack_thread)
# reply.urgency, reply.blocks — typed, validated, ready for Slack
```

<v-click>

Same mental model in both languages → I prototype in whichever the codebase already speaks.

</v-click>

<!--
Reinforces "build on your foundation": I adapt to your stack, not the reverse.
-->

---

## Prototyping velocity: how I move fast without breaking trust

<div class="grid grid-cols-3 gap-4 mt-4">

<div v-click class="p-4 rounded border border-gray-400">

### Tight loops
Build → demo → learn in days, not quarters. Always something to click.

</div>

<div v-click class="p-4 rounded border border-gray-400">

### Reuse first
Lean on the existing foundation and libraries. New code is a liability until proven.

</div>

<div v-click class="p-4 rounded border border-gray-400">

### Throwaway on purpose
Spike to learn, then rebuild the keeper properly. Separate the two cleanly.

</div>

</div>

<div v-click class="mt-8 text-center opacity-80">

Speed comes from <b>doing less, sooner</b> — not from skipping the thinking.

</div>

<!--
This is your direct answer to "how do we speed up prototyping."
-->

---

## Where I contribute, on a timeline

```mermaid {scale: 0.8}
timeline
    Day 1  : Read foundation : Ship one small fix
    Day 30 : First real feature on existing arch : Measurable improvement
    Day 90 : Own a surface area : Compounding velocity for the team
```

<!--
If mermaid feels heavy, replace with three bullet columns.
Point: value shows up early and grows.
-->

---
layout: two-cols
class: px-6
---

## Risks I'd watch

<v-clicks>

- Misreading why something is "complex"
- Breaking implicit contracts in the foundation
- Optimizing the wrong metric
- Moving fast in the wrong direction

</v-clicks>

::right::

## How I de-risk them

<v-clicks>

- Ask the people who built it, early
- Small reversible changes, behind flags
- Agree the metric *before* I build
- Demo constantly so we course-correct cheaply

</v-clicks>

---
layout: statement
---

## What I'd need from you

Access to the foundation · one person to ask "why" ·
agreement on what we're measuring

<!--
Keep it short. Shows you know collaboration is a two-way contract.
-->

---
layout: center
class: text-center
---

## Why me

<v-clicks>

I build **on** what exists instead of around it.

I ship early and let evidence steer.

I'd rather extend your head start than restart the race.

</v-clicks>

<div v-click class="pt-10 text-2xl">
  Let's walk through where I'd start. →
</div>

<!--
Close with confidence, not a list. End on the invitation to go deeper.
-->

---
layout: center
class: text-center
---

# Thank you

[ Your Name ] · [ email / link ]
