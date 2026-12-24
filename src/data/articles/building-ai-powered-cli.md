A command-line tool is a good first project with a language model. There is no interface to design, the input is already on your disk, and you see at once whether the answer is useful. In this guide we build `pulse-review`, a small Node.js program that reads a change from git and asks Claude to review it.

It has three commands: `review` looks for bugs, `refactor` suggests a simpler version of a file, and `docs` writes documentation for one. All three are the same request with different instructions.

## Set up the project

You need Node.js 22 or newer and an account in the Claude Console. The API is paid by use, so set a spending limit there before the first call.

```bash
mkdir pulse-review && cd pulse-review
npm init -y
npm pkg set type=module bin.pulse-review=./cli.ts
npm install @anthropic-ai/sdk commander
```

The SDK reads the key from the environment. Keep it there and never in the code or in a file that git can see:

```bash
export ANTHROPIC_API_KEY=your-key
```

Current Node.js runs TypeScript files directly by removing the types, so a tool of this size needs no build step.

## One function that asks the model

Everything about the API sits in one file. The rest of the program does not need to know which model answers.

```ts title="ask.ts"
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export async function ask(instructions: string, input: string): Promise<string> {
  const stream = client.messages.stream({
    model: 'claude-opus-5-6',
    max_tokens: 16000,
    system: instructions,
    messages: [{ role: 'user', content: input }],
  });

  stream.on('text', (text) => process.stdout.write(text));

  const message = await stream.finalMessage();
  if (message.stop_reason === 'refusal') throw new Error('The model declined this request.');
  if (message.stop_reason === 'max_tokens') console.error('\nThe answer was cut off. Review a smaller change.');

  return message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');
}
```

Two choices matter here. Streaming prints the answer as it is written, so the person does not stare at an empty terminal. Checking `stop_reason` tells a complete answer from one that ran out of room; without it, a cut review looks like a short one.

Model names change several times a year. Read the current list in the documentation and keep the name in one place, as above.

## Instructions that give useful reviews

"Review this code" returns a page of polite remarks. The instructions have to say what counts as a finding, what does not, and what to do when there is nothing to say:

```ts title="prompts.ts"
export const prompts = {
  review: `You review a git diff written by a colleague.
Report only problems that can cause wrong behaviour: bugs, missing error handling,
security issues, broken edge cases. Do not comment on style or naming.
For each finding give the file and line, what goes wrong, an input that triggers it,
and a fix of a few lines. Order them from the most serious.
If you find nothing, answer with one sentence that says so.`,

  refactor: `You simplify one source file without changing its behaviour.
Suggest at most three changes. For each show the code before and after
and say what became easier to read.`,

  docs: `You write reference documentation in Markdown for one source file.
Describe what is exported, the parameters, the result and the errors.
Write only what the code shows. Mark anything you are unsure about.`,
};
```

The sentence about finding nothing matters more than it seems. Without it a model tends to look for something to say, and people stop reading a tool that always complains.

## Wire up the commands

```ts title="cli.ts"
#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { program } from 'commander';
import { ask } from './ask.ts';
import { prompts } from './prompts.ts';

program.name('pulse-review').description('Reviews, simplifies and documents code');

program
  .command('review')
  .description('look for bugs in the staged change')
  .option('--base <branch>', 'compare with a branch instead of the staged files')
  .action(async ({ base }: { base?: string }) => {
    const range = base ? [`${base}...HEAD`] : ['--cached'];
    const diff = execFileSync('git', ['diff', '--unified=10', ...range], {
      encoding: 'utf8',
      maxBuffer: 20 * 1024 * 1024,
    });
    if (!diff.trim()) return console.log('Nothing to review. Stage a change or use --base.');
    await ask(prompts.review, diff);
  });

for (const name of ['refactor', 'docs'] as const) {
  program
    .command(`${name} <file>`)
    .action((file: string) => ask(prompts[name], readFileSync(file, 'utf8')).then(() => undefined));
}

program.parseAsync().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
```

`execFileSync` with a list of arguments is deliberate. Building a command as one string would let a branch name with a semicolon run something else. The option `--unified=10` adds ten lines of context around each change, so the model sees more than the edited line.

Run it on a staged change:

```bash
git add .
node cli.ts review
```

## Know what leaves your machine

The diff is sent to another company's servers. Before a team uses the tool, answer three questions: are you allowed to send this code, can a diff contain a secret, and who pays.

For secrets, stop the review when the change touches files such as `.env`, or run a scanner like gitleaks first. For cost, look at `message.usage` after each call. It holds the number of input and output tokens, and printing it teaches people quickly which reviews are expensive.

## Treat the answer as a suggestion

A review from a model can be wrong in a confident tone. Do not let the tool block a merge or edit files by itself in the first version. Collect twenty real changes in which you know what the bug was, run them all after each change of the prompt, and count what was found and what was invented. That small list is worth more than any amount of prompt polishing by feel.

## Common questions

### Do I need a framework for this?

No. One request with good instructions covers all three commands. Frameworks help when the model has to choose tools and work in several steps.

### Can I use a cheaper model?

Yes, change the name in `ask.ts` and run your list of known bugs again. The measured difference on your own code is the only one that counts.

### How do I review a very large change?

Split it by file or by commit. A person reviews smaller changes better too, and the output limit is less likely to cut the answer.

## Sources

- [Anthropic SDK for TypeScript](https://github.com/anthropics/anthropic-sdk-typescript)
- [Claude documentation: models overview](https://platform.claude.com/docs/en/about-claude/models/overview)
- [Node.js: running TypeScript](https://nodejs.org/en/learn/typescript/run-natively)
- [Commander.js](https://github.com/tj/commander.js)
