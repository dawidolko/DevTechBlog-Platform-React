A review comment is a very short text with a hard task. It has to point at a problem in something a person has just finished, without a tone of voice, and lead to a better change. Most tension in code review comes from comments that leave the reader guessing: is this an order, a question or a passing thought?

These are the habits that remove the guessing. They cost seconds, and they work in both directions, for the author and for the reviewer.

## Say how serious it is

The author cannot see what you consider important. Put a label in front:

| Label | Meaning | What the author does |
| --- | --- | --- |
| **blocking** | wrong, unsafe or it loses data | fixes it before the merge |
| **question** | I do not understand this, it may be fine | answers, best in the code itself |
| **suggestion** | it could be simpler, your decision | takes it or not, no debate needed |
| **nit** | a trifle | may ignore it |
| **praise** | this is good, keep doing it | nothing |

The convention has a written version called Conventional Comments. The exact words do not matter. What matters is that everybody in the team uses the same ones, and that a change with only suggestions and nits is approved at once.

## Write the reason, not only the request

Compare two comments on this function:

```ts title="discount.ts"
export async function applyDiscount(cartId: string, code: string) {
  const discount = await db.discount.findUnique({ where: { code } });
  if (discount.usesLeft > 0) {
    await db.discount.update({ where: { code }, data: { usesLeft: discount.usesLeft - 1 } });
    await db.cart.update({ where: { id: cartId }, data: { discountId: discount.id } });
  }
}
```

```text title="A comment that starts a discussion"
Use a transaction here.
```

```text title="A comment that ends it"
blocking: two people using the last code at the same moment both read
usesLeft = 1, and both get the discount.
A single conditional update avoids it:
UPDATE discount SET uses_left = uses_left - 1 WHERE code = $1 AND uses_left > 0
and then check that one row changed.
Also: an unknown code gives null here, and the next line throws.
```

The second one names an input that breaks the code. It is hard to argue with, easy to check, and the author learns something for the next time. It is also more precise: a transaction alone would not have fixed it at the usual isolation level.

If you cannot name what goes wrong, that is a sign to write "question" instead of "blocking".

## Comment on the code, not on the person

- "You forgot the error case" becomes "What happens here when the request fails?"
- "Why did you do it like this?" becomes "What was the reason for the second query? I would expect the first one to be enough."
- "Obviously", "just" and "simply" can go. If it were obvious, it would already be there.

A question is not a trick for sounding polite. Ask it when you want to know. If you are sure, say so plainly and give the reason.

## Read in the right order

Reading files from top to bottom finds commas and misses mistakes in the idea. Go from large to small:

1. **Purpose.** Read the description. Is this the right change, and is it one change?
2. **Tests.** What do they say it does? Which case is missing?
3. **Design.** Is the code in the right place? What will the next person have to know?
4. **Details.** Errors, edge cases, input from outside, names.

Stop at the first step that fails. Thirty remarks about lines are a waste when the approach will change. In that case write one comment and offer to talk.

Formatting should not appear on the list. A formatter and a linter settle it without people.

## Agree on how fast

A change that waits two days costs more than the review: the author starts something else, conflicts pile up and the next change grows bigger, because nobody wants to wait twice. Google's public guide for reviewers sets one working day as the longest acceptable time for a first answer.

Answering does not mean finishing. "I will read this after lunch, the description looks fine" is an answer.

Three rounds in writing about the same line are a signal to call. Then write the conclusion in the comment, so the next reader does not see an argument without an end.

## When it is your code

- **Review it yourself first.** Open the change as a stranger would. You will find the forgotten `console.log` before anybody else.
- **Keep it small.** A change of 100 lines gets questions about the logic. A change of 2000 gets "looks good to me".
- **Describe what a reader cannot see:** why, what else you tried, how to test it, which part you are unsure about.
- **Answer questions in the code.** If a reviewer had to ask, the next person will too. A better name or one comment serves both.
- **Do not take suggestions out of politeness.** "I left it, because the list never has more than ten items" is a good reply.

## A template for the team

Paste it into `.github/pull_request_template.md` and remove what you do not use:

```markdown title="pull_request_template.md"
## Why
What problem this solves, with a link.

## What changed
Two or three sentences. What is deliberately left out.

## How to check it
Steps, or the test that covers it.

## Look here first
The part I am least sure about.
```

The last heading is the most useful one. It invites the reviewer to the place where a second pair of eyes changes something.

## Common questions

### How many reviewers does a change need?

One who knows the area is enough for most changes. Two reviewers often each assume that the other one looked carefully. Ask a second person when the change touches security, money or data that cannot be restored.

### Should I approve with open comments?

Yes, when only suggestions and nits are left and you trust the author. It saves a round. Do not do it with a blocking comment.

### Can a tool replace the review?

Linters, tests and language models catch part of the mistakes, and it is good to let them go first. They do not know whether the change is the right one, and they do not spread knowledge in the team.

## Sources

- [Google Engineering Practices: code review](https://google.github.io/eng-practices/review/)
- [Conventional Comments](https://conventionalcomments.org/)
