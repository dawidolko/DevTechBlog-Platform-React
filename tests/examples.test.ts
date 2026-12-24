/*
 * Runs every example marked with "run" in an article and compares what it prints with the output shown to the reader.
 * The examples are translated by TypeScript first, because Node.js does not know decorators yet. Types are checked as well.
 */
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { promisify } from 'node:util';
import ts from 'typescript';
import { posts } from '../src/data/posts.ts';
import { articleSource } from '../src/server/content.ts';
import { runnableExamples } from '../src/server/markdown.ts';

const run = promisify(execFile);
const folder = mkdtempSync(join(tmpdir(), 'devpulse-'));
after(() => rmSync(folder, { recursive: true }));

const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'],
  strict: true, skipLibCheck: true, moduleDetection: ts.ModuleDetectionKind.Force, types: ['node'], typeRoots: [join(process.cwd(), 'node_modules/@types')], outDir: folder,
};
const examples = posts.flatMap((post) => runnableExamples(articleSource(post.id)).map((example, index) => ({ ...example, post: post.id, file: join(folder, `${post.id}-${index}.ts`) })));
for (const example of examples) writeFileSync(example.file, example.code);
writeFileSync(join(folder, 'package.json'), '{"type":"module"}');
const program = ts.createProgram(examples.map((example) => example.file), options);
program.emit();

test('there are examples to run', () => assert.ok(examples.length >= 12, `${examples.length} found`));

for (const example of examples) {
  test(`${example.post}: ${example.title}`, async () => {
    const errors = ts.getPreEmitDiagnostics(program, program.getSourceFile(example.file)).map((item) => ts.flattenDiagnosticMessageText(item.messageText, '\n'));
    assert.deepEqual(errors, [], 'type errors');
    assert.notEqual(example.output, '', 'the article shows no output');
    const { stdout } = await run(process.execPath, [example.file.replace(/\.ts$/, '.js')], { env: { ...process.env, NO_COLOR: '1' } });
    assert.equal(stdout.trim(), example.output);
  });
}
