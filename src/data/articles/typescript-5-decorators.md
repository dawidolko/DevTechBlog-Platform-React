Since version 5.0, TypeScript understands decorators the way the ECMAScript proposal defines them, with no compiler flag. They look like the old ones and work differently. Most confusion comes from tutorials that mix the two.

This article shows the standard version: what a decorator receives, three patterns that are worth having, and the places where the old flag is still needed.

## Standard and legacy decorators are two features

The `@` sign is the only thing they share. The signature, the type checking and the emitted code are different, so a decorator written for one side usually fails on the other.

| | Standard (no flag) | Legacy (`experimentalDecorators`) |
| --- | --- | --- |
| Arguments of a method decorator | the method and a context object | target, name and property descriptor |
| Fields, accessors, methods, classes | yes | yes |
| Constructor and method parameters | no | yes |
| `emitDecoratorMetadata` | not available | available |
| `accessor` keyword | designed for it | not used |

The proposal is at stage 3 in TC39. That means the design is finished and engines are implementing it, but it is not yet part of the published language standard. Until the browsers and Node.js you support run it natively, a compiler has to translate it.

## Anatomy of a method decorator

A decorator is a function that receives the thing it decorates and a context. For a method it may return a replacement:

```ts title="logged.ts" run
function logged<This, Args extends unknown[], Return>(
  method: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
) {
  const name = String(context.name);
  return function (this: This, ...args: Args): Return {
    console.log(`${name}(${args.join(', ')})`);
    const result = method.apply(this, args);
    console.log(`${name} -> ${result}`);
    return result;
  };
}

class Basket {
  @logged
  total(price: number, count: number) {
    return price * count;
  }
}

new Basket().total(12, 3);
```

```text title="Output"
total(12, 3)
total -> 36
```

The type parameters look heavy. They earn their place: `this`, the arguments and the result keep their types, and putting `@logged` on something that is not a method is a compile error.

The context carries `kind`, `name`, `static`, `private`, `access` and `addInitializer`. The last one runs code when the class or the instance is set up, which is what the next pattern uses.

## Pattern 1: a method that keeps its this

Passing a method as a callback loses `this`. A decorator can bind it once for each instance:

```ts title="bound.ts" run
function bound(method: Function, context: ClassMethodDecoratorContext) {
  context.addInitializer(function (this: any) {
    this[context.name] = method.bind(this);
  });
}

class Counter {
  count = 0;

  @bound
  increment() {
    this.count += 1;
  }
}

const counter = new Counter();
const { increment } = counter;
increment();
increment();
console.log(counter.count);
```

```text title="Output"
2
```

For a single callback an arrow function is shorter and clearer. The decorator makes sense when a class has many such methods.

## Pattern 2: validation with accessor

The `accessor` keyword turns a field into a private slot with a getter and a setter. A decorator can wrap both, so the rule lives next to the field:

```ts title="range.ts" run
function range(min: number, max: number) {
  return function <This>(
    target: ClassAccessorDecoratorTarget<This, number>,
    context: ClassAccessorDecoratorContext<This, number>,
  ): ClassAccessorDecoratorResult<This, number> {
    const check = (value: number) => {
      if (value < min || value > max) {
        throw new RangeError(`${String(context.name)} must be between ${min} and ${max}, got ${value}`);
      }
      return value;
    };
    return {
      init: check,
      set(value) {
        target.set.call(this, check(value));
      },
    };
  };
}

class Thermostat {
  @range(5, 30) accessor temperature = 20;
}

const home = new Thermostat();
home.temperature = 22;
console.log(home.temperature);
try {
  home.temperature = 45;
} catch (error) {
  console.log((error as Error).message);
}
```

```text title="Output"
22
temperature must be between 5 and 30, got 45
```

This is fine for a value set by your own code. For data that arrives from outside, such as a request body, a schema library that checks the whole object at once gives better messages.

## Pattern 3: a registry instead of injection by type

Dependency injection is where the two versions differ most. The well-known style, `constructor(private readonly users: UserService)` with the type deciding what is injected, needs parameter decorators and emitted type metadata. The standard has neither.

What it can do is register a class under a name:

```ts title="registry.ts" run
type Handler = { handle(payload: string): string };
const handlers = new Map<string, new () => Handler>();

function handles(event: string) {
  return function <T extends new () => Handler>(target: T, _context: ClassDecoratorContext<T>) {
    handlers.set(event, target);
  };
}

@handles('order.paid')
class SendReceipt implements Handler {
  handle(payload: string) {
    return `receipt for ${payload}`;
  }
}

const HandlerClass = handlers.get('order.paid')!;
console.log(new HandlerClass().handle('order 17'));
```

```text title="Output"
receipt for order 17
```

It works, with one trap: a class nobody imports is never evaluated, so it is never registered. Keep one file that imports all handlers.

## Should you switch an existing project?

Look at the framework first. NestJS, TypeORM and other libraries built on parameter decorators or `emitDecoratorMetadata` expect the legacy flag, and removing it breaks them. Leave `experimentalDecorators` on in those projects until the library says otherwise.

A new library or an application without such a framework can use the standard version. Two checks before you start:

1. Is there a flag left in a shared `tsconfig` that you extend? With `experimentalDecorators` on, standard decorators fail to compile with confusing messages about argument counts.
2. Does the rest of the toolchain agree? The bundler, the test runner and the linter each parse the file on their own.

If a plain function does the job, prefer it. `const total = logged(basket.total)` needs no explanation. A decorator is worth it when the same rule repeats on many classes and the reader should see it at the declaration.

## Common questions

### Do I still need experimentalDecorators in TypeScript 5?

Only for the legacy version, usually because a framework requires it. Without the flag, TypeScript 5.0 and newer compiles the standard decorators.

### Can standard decorators decorate constructor parameters?

No. The proposal does not cover parameters. Libraries that inject by parameter need the legacy flag.

### Are decorators slow?

A decorator runs once, when the class is defined. A replaced method adds one extra function call each time, which matters only in very hot loops.

## Sources

- [TypeScript 5.0 release notes: Decorators](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html)
- [TC39 proposal: Decorators](https://github.com/tc39/proposal-decorators)
- [TypeScript handbook: legacy decorators](https://www.typescriptlang.org/docs/handbook/decorators.html)
