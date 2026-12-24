Expectations of a senior engineer are rarely about typing code faster. They are about decisions that affect other people: which way to go, what to leave out, what will hurt in a year. A good decision that nobody understood is not carried out, so part of the job is explaining.

This is a skill with parts you can practise. Here are three of them, each with a text you can copy: proposing a change, collecting opinions early enough, and giving feedback that leads somewhere.

## Propose a change on one page

Most technical proposals start with the solution. The reader does not know the problem yet, so the discussion goes to details: this library or that one. Put things in the order in which another person needs them.

The STAR scheme from job interviews works well here if you turn it towards the future:

| Part | Question it answers | Example |
| --- | --- | --- |
| Situation | What is happening now? | The nightly export takes six hours and fails about once a week. |
| Task | What has to change, and how will we know? | It should finish in one hour and restart from the place where it stopped. |
| Action | What do you propose, and what did you reject? | Split it into batches with a saved position. A new tool was considered and would take longer to introduce. |
| Result | What do we get, what does it cost, what can go wrong? | About two weeks of work for one person. During the change both exports run side by side. |

Numbers in the first row are worth more than adjectives everywhere else. "Slow" starts an argument, "six hours" ends it.

Always name one option that you rejected, with the reason. It shows that the choice was a choice, and it saves a meeting in which somebody suggests exactly that.

## Ask for opinions at 30, 60 and 90 percent

People share work when it is finished, because an unfinished document feels embarrassing. By then a remark about the direction means throwing away a week, so reviewers keep it to themselves and correct commas.

Say how finished the document is and what kind of answer you want:

- **At 30 percent:** the problem and a rough direction, half a page. Ask: "Is this the right problem? What am I missing?" Do not ask about wording.
- **At 60 percent:** the approach with its main trade-offs. Ask the people who will live with the result: operations, support, the team whose API you will use.
- **At 90 percent:** the full text. Ask for errors and gaps. The direction is settled, and you can say so.

Write the question at the top of the document, with a date:

```text title="First lines of a proposal"
Status: 30% draft. The direction is open, the wording is not important yet.
I need: an answer to one question. Can billing accept orders with a delay
of up to five minutes?
From: Marta (billing), Tomek (operations)
By: Thursday. Without objections I will go on with option B.
```

The last line matters. Silence is common, and a stated default lets work continue without forcing anybody.

## Give feedback that can be used

"This code is messy" is a judgement, and the natural answer to a judgement is defence. Three parts turn it into something a person can act on:

1. **Observation:** what you saw, without an opinion about the person.
2. **Impact:** why it matters.
3. **Request:** what you would like instead.

Compare the two versions of the same remark:

```text title="Before"
You never write tests. Please be more careful.
```

```text title="After"
The last two changes to the discount code had no tests, and both came back
from production. It took Ola a day to find the second one.
Could you add a test for each rule in this file before we merge? I can show
you how the cart tests are set up, it is about half an hour.
```

The second one is longer and kinder at the same time. It also contains an offer, which often tells you that the reason was not laziness but a missing example.

Praise works in the same way. "Good job" is pleasant and forgotten. "The table with failure cases in your proposal saved us a meeting" tells a person what to do again.

## Disagree without losing the week

You will sometimes be outvoted. Useful sentences for that moment:

- "What would have to be true for this option to be the better one?" It moves the talk from opinions to conditions that can be checked.
- "I see two risks. If we accept them on purpose, I am fine with it. Can we write them down?"
- "I would choose differently, and I will support this one." Say it once, mean it, and do not come back to it in the corridor.

Decisions that are easy to undo do not deserve a long discussion. Ask first: "How expensive is it to change our mind in a month?" If the answer is one day, try it.

## How to practise

Choose one thing for the next two weeks:

- Before each message to more than five people, move the request to the first sentence.
- Send one document at 30 percent and note what changed because of it.
- After a decision, write three lines: what, why, and when to look at it again. In half a year they will be the most read text in the repository.

You do not need a title to start. All of this works in your first job too.

## Common questions

### Is communication more important than technical skill?

They multiply each other. Clear writing about a weak idea only shows the weakness sooner. Technical judgement nobody understands does not change anything.

### What if English is not my first language?

Short sentences are an advantage. Write one idea per sentence and use a table when you compare. Readers in an international team will thank you.

### How long should a technical proposal be?

One or two pages for the main text. Move measurements and diagrams to the end, so the people who decide can stop reading earlier.

## Sources

- [Google: technical writing courses](https://developers.google.com/tech-writing)
- [Architecture decision records](https://adr.github.io/)
- [Center for Creative Leadership: Situation, Behavior, Impact](https://www.ccl.org/articles/leading-effectively-articles/closing-the-gap-between-intent-vs-impact-sbii/)
