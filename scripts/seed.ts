import { config } from 'dotenv';
config({ path: '.env.local' });
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const DEMO_USER_ID = process.env.DEMO_USER_ID!;

// Deterministic UUIDs for re-runnable upserts
const SESSION_IDS = {
  orgChem: '11111111-1111-1111-1111-111111111111',
  apHistory: '22222222-2222-2222-2222-222222222222',
  stats: '33333333-3333-3333-3333-333333333333',
};

const sessions = [
  {
    id: SESSION_IDS.orgChem,
    user_id: DEMO_USER_ID,
    title: 'Organic Chemistry - Chapter 4',
    subject: 'Organic Chemistry',
    context: `My notes on reaction mechanisms:

SN1 vs SN2 reactions:
- SN2 is a one-step mechanism, the nucleophile attacks and the leaving group leaves at the same time
- SN1 happens in two steps, the leaving group leaves first then the nucleophile attacks
- I think SN1 works better with primary carbons? Or was it SN2?
- Strong nucleophiles favor SN2
- Polar protic solvents favor SN1 (something about stabilizing the carbocation?)

Nucleophiles and leaving groups:
- Good leaving groups are weak bases (like halides)
- OH- is a strong nucleophile
- I'm confused about whether stereochemistry changes with SN1 or SN2
- Something about "inversion" with SN2 but I don't fully get why`,
  },
  {
    id: SESSION_IDS.apHistory,
    user_id: DEMO_USER_ID,
    title: 'Civil War Essay Prep',
    subject: 'AP U.S. History',
    context: `Essay prompt: "Analyze the causes of the American Civil War. Were the roots primarily economic, political, or moral?"

My bullet points so far:
- Slavery was the main cause obviously
- States' rights debate - South wanted to keep making their own decisions
- Lincoln's election in 1860 was the final trigger
- Southern economy depended on slave labor for cotton
- Abolitionists like Frederick Douglass and Harriet Beecher Stowe raised moral arguments
- Missouri Compromise tried to balance free/slave states
- Dred Scott decision made things worse

I need to organize this into a real argument but I'm not sure how to structure the essay or if I'm missing important causes.`,
  },
  {
    id: SESSION_IDS.stats,
    user_id: DEMO_USER_ID,
    title: 'Hypothesis Testing Review',
    subject: 'Statistics 101',
    context: `My notes on hypothesis testing:

- Null hypothesis (H0): the thing you're trying to disprove, usually "no effect" or "no difference"
- Alternative hypothesis (H1): what you think is actually true
- P-value: probability of getting your result if H0 is true
- If p-value < alpha (usually 0.05), reject H0
- Type I error: rejecting H0 when it's actually true (false positive)
- Type II error: failing to reject H0 when it's actually false (false negative)

I'm confused about:
- When exactly do I reject vs fail to reject? The p-value thing is confusing
- What does "statistically significant" actually mean in practice?
- How do Type I and Type II errors relate to each other?`,
  },
];

const messages: {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
}[] = [
  // === Organic Chemistry session ===
  {
    id: 'a1111111-0001-0001-0001-000000000001',
    session_id: SESSION_IDS.orgChem,
    role: 'user',
    content:
      "I'm really struggling with SN1 vs SN2 reactions. Can you help me understand when each one happens?",
  },
  {
    id: 'a1111111-0001-0001-0001-000000000002',
    session_id: SESSION_IDS.orgChem,
    role: 'assistant',
    content: `Great question — this is one of the trickiest distinctions in organic chemistry, but once it clicks, it'll stick.

Let me start with a question: In your notes, you mentioned you're unsure whether SN1 or SN2 works better with primary carbons. What's your current best guess, and why?

A hint to think about: SN2 is a *concerted* mechanism — the nucleophile has to physically access the carbon. What would happen if that carbon had a lot of bulky groups attached to it?`,
  },
  {
    id: 'a1111111-0001-0001-0001-000000000003',
    session_id: SESSION_IDS.orgChem,
    role: 'user',
    content:
      "Oh wait, so if SN2 needs to access the carbon, then it would work better with primary carbons because there's less stuff in the way? And SN1 would be better with tertiary because the carbocation is more stable?",
  },
  {
    id: 'a1111111-0001-0001-0001-000000000004',
    session_id: SESSION_IDS.orgChem,
    role: 'assistant',
    content: `Exactly right! You just nailed the key principle. Let me confirm:

**SN2** → primary > secondary >> tertiary (steric hindrance matters)
**SN1** → tertiary > secondary >> primary (carbocation stability matters)

Now here's a follow-up: You mentioned that stereochemistry changes but you're not sure how. Let me give you a visual way to think about it.

In SN2, the nucleophile attacks from the *back side* of the carbon — like flipping an umbrella inside out. This always gives you **inversion of configuration** (called a Walden inversion).

In SN1, the carbocation intermediate is **flat** (sp2 hybridized). The nucleophile can attack from either side. What do you think that means for the stereochemistry of the product?`,
  },
  {
    id: 'a1111111-0001-0001-0001-000000000005',
    session_id: SESSION_IDS.orgChem,
    role: 'user',
    content:
      'If it can attack from either side... you get a mix of both? Like a racemic mixture?',
  },
  {
    id: 'a1111111-0001-0001-0001-000000000006',
    session_id: SESSION_IDS.orgChem,
    role: 'assistant',
    content: `Yes! You get a **racemic mixture** — roughly equal amounts of both enantiomers. In practice it's often not perfectly 50/50 because the leaving group can partially block one side as it departs, but for exam purposes: SN1 = racemization, SN2 = inversion.

So to summarize what you've learned:
- **SN2**: one step, backside attack, inversion, favored by primary substrates + strong nucleophiles + polar *aprotic* solvents
- **SN1**: two steps, flat carbocation, racemization, favored by tertiary substrates + polar *protic* solvents

One thing I noticed in your notes — you mentioned polar protic solvents favor SN1 but you seemed unsure about why. Can you take a guess at why a polar protic solvent helps SN1 but not SN2?`,
  },

  // === AP U.S. History session ===
  {
    id: 'a2222222-0001-0001-0001-000000000001',
    session_id: SESSION_IDS.apHistory,
    role: 'user',
    content:
      "I have my bullet points but I don't know how to turn them into an actual essay argument. Can you help me figure out a structure?",
  },
  {
    id: 'a2222222-0001-0001-0001-000000000002',
    session_id: SESSION_IDS.apHistory,
    role: 'assistant',
    content: `Good instinct to think about structure before writing — that's what separates a good AP essay from a great one.

Looking at your bullet points, you have solid raw material. But I notice your notes lean heavily on slavery and moral arguments. The essay prompt asks you to weigh **economic, political, and moral** causes. Let me ask you:

1. What **economic** causes do you have beyond "the Southern economy depended on slave labor"? Think about the North's economy too — how was it different, and why did that create tension?

2. Your "states' rights" point is political, but it's a bit surface-level. Can you think of specific *events* or *compromises* that show the political system breaking down?

Getting these two areas stronger will give you a much more balanced essay. What comes to mind?`,
  },
  {
    id: 'a2222222-0001-0001-0001-000000000003',
    session_id: SESSION_IDS.apHistory,
    role: 'user',
    content:
      "For economic, I know the North was more industrialized while the South was agricultural. There were also tariff disputes — the South hated tariffs because they made imported goods more expensive. For political events, there was the Kansas-Nebraska Act and Bleeding Kansas, and I guess the Compromise of 1850?",
  },
  {
    id: 'a2222222-0001-0001-0001-000000000004',
    session_id: SESSION_IDS.apHistory,
    role: 'assistant',
    content: `Now we're getting somewhere. Those are strong additions. Let me suggest a thesis structure:

**Thesis idea**: While the moral debate over slavery was the root cause of the Civil War, it was the *political failures* to contain the issue and the *economic divergence* between North and South that made war inevitable.

This lets you argue that all three factors mattered but they **built on each other**. Here's a possible essay structure:

**Para 1** — Economic divergence: industrial North vs. agrarian South, tariff conflicts (Tariff of Abominations), how different economies created different interests

**Para 2** — Political breakdown: Missouri Compromise, Compromise of 1850, Kansas-Nebraska Act, Dred Scott — show a pattern of failed attempts to hold the Union together

**Para 3** — Moral catalyst: abolitionist movement, Uncle Tom's Cabin, how moral arguments made compromise politically impossible

**Para 4** — The breaking point: Lincoln's election, secession, how all three threads converged

One thing I'd push you to research: the **Tariff of Abominations (1828)** and the **Nullification Crisis**. These show economic *and* political tensions decades before the war. Do you know about John C. Calhoun's role in that?`,
  },
  {
    id: 'a2222222-0001-0001-0001-000000000005',
    session_id: SESSION_IDS.apHistory,
    role: 'user',
    content:
      "I've heard of the Nullification Crisis but I don't remember the details. Calhoun was vice president and argued states could nullify federal laws they disagreed with?",
  },
  {
    id: 'a2222222-0001-0001-0001-000000000006',
    session_id: SESSION_IDS.apHistory,
    role: 'assistant',
    content: `That's the gist of it! Calhoun argued that states had the right to declare federal laws unconstitutional and refuse to enforce them. President Andrew Jackson pushed back hard — he threatened to send troops to South Carolina.

This is a goldmine for your essay because it shows:
- **Economic** cause: the South opposed tariffs that hurt their trade
- **Political** cause: the states' rights doctrine that would later justify secession
- **Timeline**: these tensions existed 30+ years before the war

I'd recommend adding a sentence or two about the Nullification Crisis in your economic/political paragraphs. It's a great example of how the same fundamental disagreements kept resurfacing.

Here's your action plan:
1. Research the Nullification Crisis and Tariff of Abominations for specific details
2. Look into the Compromise of 1850 — what were its key provisions and why did it ultimately fail?
3. Draft your thesis statement using the three-thread structure we discussed
4. Write your body paragraphs with at least 2-3 specific historical examples each

How does that structure feel? Do you want to work on any particular paragraph first?`,
  },

  // === Statistics session ===
  {
    id: 'a3333333-0001-0001-0001-000000000001',
    session_id: SESSION_IDS.stats,
    role: 'user',
    content:
      "I know the basics of hypothesis testing but I keep getting confused about when to reject the null. Can you explain it in a way that actually makes sense?",
  },
  {
    id: 'a3333333-0001-0001-0001-000000000002',
    session_id: SESSION_IDS.stats,
    role: 'assistant',
    content: `Let's make this concrete with an analogy.

Imagine you're a jury in a trial. The **null hypothesis** is like "innocent until proven guilty." You *start by assuming* the defendant is innocent (H0 = no effect / no difference).

The **p-value** is like asking: "If this person were truly innocent, how likely is it that we'd see this much evidence against them?"

- If the evidence is *really unlikely* under innocence (p-value < 0.05), you reject the presumption of innocence → **reject H0**
- If the evidence *could plausibly happen* even if they're innocent (p-value ≥ 0.05), you don't have enough to convict → **fail to reject H0**

Notice I said "fail to reject" — not "accept." Just like a jury says "not guilty" (not "innocent"). You're not *proving* H0 is true, you just don't have enough evidence against it.

Does that framing help? Let me check your understanding: if you get a p-value of 0.03 with an alpha of 0.05, what do you do and why?`,
  },
  {
    id: 'a3333333-0001-0001-0001-000000000003',
    session_id: SESSION_IDS.stats,
    role: 'user',
    content:
      "Ok so 0.03 is less than 0.05, so you reject H0. Because there's only a 3% chance you'd see that result if H0 were true, which is pretty unlikely. So you conclude there probably IS an effect?",
  },
  {
    id: 'a3333333-0001-0001-0001-000000000004',
    session_id: SESSION_IDS.stats,
    role: 'assistant',
    content: `Perfect! You've got the logic down.

Now let's tackle the part you said confuses you — Type I and Type II errors and how they relate.

Going back to our trial analogy:
- **Type I error** (false positive): Convicting an innocent person. You rejected H0, but H0 was actually true. The probability of this = **alpha** (usually 0.05).
- **Type II error** (false negative): Letting a guilty person go free. You failed to reject H0, but H0 was actually false. The probability of this = **beta**.

Here's the tricky relationship: **they trade off against each other.**

If you make alpha really small (say 0.01) to reduce false positives, you're setting a very high bar for evidence. That means you're more likely to *miss* real effects → Type II errors go up.

Think of it like airport security:
- Very strict screening (low alpha) → fewer innocent people flagged, but more threats slip through
- Very lenient screening (high alpha) → catches more threats, but flags lots of innocent people

Quick question for you: In medical testing for a serious disease, would you rather have a lower alpha or a lower beta? Why?`,
  },
  {
    id: 'a3333333-0001-0001-0001-000000000005',
    session_id: SESSION_IDS.stats,
    role: 'user',
    content:
      "For a serious disease you'd probably want lower beta, right? Because a false negative (telling someone they don't have a disease when they do) could be really dangerous. You'd rather have some false positives than miss actual cases.",
  },
  {
    id: 'a3333333-0001-0001-0001-000000000006',
    session_id: SESSION_IDS.stats,
    role: 'assistant',
    content: `Exactly! In medical screening, missing a real case (Type II) is often much worse than a false alarm (Type I). That's why many medical tests use a higher alpha — they'd rather flag too many people and do follow-up testing than miss someone who's sick.

This is a great exam concept: the "right" alpha depends on the **context and consequences** of each error type.

Let me also introduce one more term: **Power** = 1 - beta. Power is the probability of correctly detecting a real effect. Higher power = fewer Type II errors.

You can increase power by:
1. Increasing sample size (more data = clearer signal)
2. Increasing alpha (but increases Type I error)
3. Having a larger actual effect size (not always in your control)

Here's what I'd suggest for your study plan:
1. Practice 3-4 hypothesis testing problems end-to-end (state hypotheses → calculate p-value → make decision)
2. Draw a 2x2 decision matrix (Reality vs. Decision) showing where Type I and Type II errors fall
3. For each practice problem, ask: "What would a Type I error look like here? What about Type II?"

Want to try a practice problem together?`,
  },
];

const insights = [
  {
    id: 'b1111111-0001-0001-0001-000000000001',
    session_id: SESSION_IDS.orgChem,
    topics: [
      'SN1 vs SN2 mechanism comparison',
      'Substrate effects (primary vs tertiary)',
      'Stereochemistry: inversion vs racemization',
      'Nucleophile strength',
    ],
    gaps: [
      'Solvent effects on SN1 vs SN2 (polar protic vs aprotic)',
      'Elimination reactions as competing pathways',
      'Leaving group ability ranking',
    ],
    next_steps: [
      'Explain why polar protic solvents favor SN1',
      'Review polar aprotic solvent examples',
      'Practice predicting SN1 vs SN2 with mixed conditions',
    ],
  },
  {
    id: 'b2222222-0001-0001-0001-000000000001',
    session_id: SESSION_IDS.apHistory,
    topics: [
      'Slavery as root cause of the Civil War',
      'Economic divergence: industrial North vs agrarian South',
      'Tariff disputes and Nullification Crisis',
      'Political compromises: Missouri, 1850, Kansas-Nebraska',
      'Abolitionist movement',
    ],
    gaps: [
      'Detailed knowledge of Compromise of 1850 provisions',
      'Economic arguments beyond slavery (tariffs, trade)',
      'Connecting moral, economic, and political threads in thesis',
    ],
    next_steps: [
      'Research Nullification Crisis and Tariff of Abominations',
      'Study Compromise of 1850 provisions and why it failed',
      'Draft thesis using three-thread structure',
      'Write body paragraphs with 2-3 historical examples each',
    ],
  },
  {
    id: 'b3333333-0001-0001-0001-000000000001',
    session_id: SESSION_IDS.stats,
    topics: [
      'Null and alternative hypotheses',
      'P-value interpretation',
      'Decision rule: reject vs fail to reject H0',
      'Type I and Type II errors',
      'Statistical power (1 - beta)',
    ],
    gaps: [
      'Calculating p-values from test statistics',
      'Choosing appropriate statistical tests',
      'Relationship between sample size and power',
    ],
    next_steps: [
      'Work through 3-4 complete hypothesis testing problems',
      'Draw a 2x2 Type I/II error decision matrix',
      'Practice identifying error types in real-world scenarios',
      'Review how to calculate power for a given test',
    ],
  },
];

async function seed() {
  console.log('Seeding demo data...\n');

  // Upsert sessions
  for (const session of sessions) {
    const { error } = await supabase.from('sessions').upsert(session);
    if (error) {
      console.error(`Failed to upsert session "${session.title}":`, error.message);
    } else {
      console.log(`  Session: ${session.title}`);
    }
  }

  // Upsert messages
  for (const msg of messages) {
    const { error } = await supabase.from('messages').upsert(msg);
    if (error) {
      console.error(`Failed to upsert message ${msg.id}:`, error.message);
    }
  }
  console.log(`  Messages: ${messages.length} upserted`);

  // Upsert insights
  for (const insight of insights) {
    const { error } = await supabase.from('session_insights').upsert(insight);
    if (error) {
      console.error(`Failed to upsert insight ${insight.id}:`, error.message);
    }
  }
  console.log(`  Insights: ${insights.length} upserted`);

  // Upsert audit log entries for demo
  const auditEntries = sessions.map((s) => ({
    id: `c${s.id.slice(1)}`,
    user_id: DEMO_USER_ID,
    session_id: s.id,
    action: 'session_created',
    metadata: { session_title: s.title },
  }));

  for (const entry of auditEntries) {
    const { error } = await supabase.from('audit_log').upsert(entry);
    if (error) {
      console.error(`Failed to upsert audit entry:`, error.message);
    }
  }
  console.log(`  Audit entries: ${auditEntries.length} upserted`);

  console.log('\nDone!');
}

seed().catch(console.error);
