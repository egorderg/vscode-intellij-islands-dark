// @ts-nocheck

// ===================== Directives & Comments =====================
/// <reference path="./nonexistent.d.ts" />
// TODO: highlight single-line comments
/* Block comment */
/** JSDoc comment with {@link Map} & @deprecated tag */
/**
 * Adds two numbers.
 * @param a first number
 * @param b second number
 * @returns sum
 */

// ===================== Basic Types =====================
let num: number = 42;
let str: string = `hello \n world`;
let bool: boolean = true;
let n: null = null;
let u: undefined = undefined;
let v: void = undefined as void;
let sym: symbol = Symbol("sym");
let big: bigint = 12345678901234567890n;
let anyVal: any = Math.random() > 0.5 ? 0 : "x";
let unk: unknown = JSON.parse("{}");

// ===================== Literals & Assertions =====================
const tupleConst = [1, 2, 3] as const;
const objConst = { role: "admin", flags: ["A", "B"] } as const;
const tpl: `${"GET" | "POST"}/${string}` = "GET/users";
let literal: 0 | 1 | "off" | "on" = "off";

// ===================== Arrays, Tuples, Unions, Intersections =====================
let arr: Array<number> = [1, 2, 3];
let arr2: number[] = [4, 5, 6];
let tup: [string, number?, ...boolean[]] = ["age", 99, true, false];

interface A {
  id: string;
}
interface B {
  active: boolean;
}
type UnionAB = A | B;
type InterAB = A & B;

const user: InterAB = { id: "u1", active: true };

// ===================== Enums =====================
enum Color {
  Red = 1,
  Green,
  Blue,
}
const color: Color = Color.Green;

const enum Bit {
  Read = 1 << 0,
  Write = 1 << 1,
  Execute = 1 << 2,
}
const perms: Bit = Bit.Read | Bit.Write;

// ===================== Interfaces, Types, Mapped & Conditional Types =====================
interface Point {
  x: number;
  y: number;
  readonly tag?: string;
}

type ReadonlyDeep<T> = {
  readonly [K in keyof T]: T[K] extends object ? ReadonlyDeep<T[K]> : T[K];
};

type Primitive = string | number | boolean | bigint | symbol | null | undefined;

type NonNullableKeys<T> = {
  [K in keyof T as undefined extends T[K] ? never : K]: T[K];
};

type ExtractArrayType<T> = T extends (infer U)[] ? U : never;

type Merge<T, U> = {
  [K in keyof T | keyof U]: K extends keyof U
    ? U[K]
    : K extends keyof T
    ? T[K]
    : never;
};

// ===================== Utility Types & keyof/typeof =====================
const defaultPoint = { x: 0, y: 0 };
type DefaultPoint = typeof defaultPoint;

type Keys = keyof Point; // "x" | "y" | "tag"

type PartialPoint = Partial<Point>;

type RequiredPoint = Required<Point>;

type RecordMap = Record<`col-${number}`, string>;

type PickXY = Pick<Point, "x" | "y">;

type OmitTag = Omit<Point, "tag">;

type ReadonlyPoint = Readonly<Point>;

// ===================== Function Overloads, Type Predicates, Assertions =====================
function isString(x: unknown): x is string {
  return typeof x === "string";
}

function over(x: number): number;
function over(x: string): string;
function over(x: number | string) {
  return x;
}

function assertIsDefined<T>(
  value: T,
  message = "Expected value to be defined"
): asserts value is NonNullable<T> {
  if (value == null) throw new Error(message);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const fnExpr: (a: number, b?: number, ...rest: string[]) => number = (
  a,
  b = 0,
  ...rest
) => a + b + rest.length;

// ===================== Async/Await, Promises, Generators =====================
async function fetchData<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<T> {
  // fake fetch for theme purposes
  return new Promise<T>((resolve) => setTimeout(() => resolve({} as T), 10));
}

async function runAsync() {
  try {
    const data = await fetchData<{ ok: boolean }>(
      new URL("https://example.com")
    );
    if (!data.ok) throw new Error("Not OK");
  } catch (e) {
    if (e instanceof Error) console.error(e.message);
  } finally {
    // noop
  }
}

function* idGen(start = 0): Generator<number, void, number> {
  let i = start;
  while (true) {
    const reset = yield i++;
    if (reset) i = start;
  }
}

// ===================== Classes, Fields, Accessors, Abstract, Implements =====================
interface Disposable {
  dispose(): void;
}

abstract class Base implements Disposable {
  static version = "1.0.0";
  static #secret = 123;
  protected _createdAt = new Date();
  #counter = 0;

  constructor(public readonly id: string) {}

  get counter() {
    return this.#counter;
  }
  set counter(v: number) {
    this.#counter = v;
  }

  abstract describe(): string;

  dispose(): void {
    /* no-op */
  }

  static {
    // static initialization block
    this.version = this.version.toUpperCase();
  }
}

class Box<T extends Primitive = string> extends Base {
  public value!: T;
  constructor(id: string, value: T) {
    super(id);
    this.value = value;
  }
  override describe() {
    return `Box<${typeof this.value}>#${this.id}`;
  }
}

class Point2D implements Point {
  constructor(public x: number, public y: number, public tag?: string) {}
}

// ===================== Decorators (experimental) =====================
function sealed<T extends { new (...args: any[]): {} }>(ctor: T) {
  Object.seal(ctor);
  Object.seal(ctor.prototype);
}

function log(target: any, key: string, descriptor: PropertyDescriptor) {
  const original = descriptor.value as Function;
  descriptor.value = function (...args: unknown[]) {
    console.log(`>> ${key}(`, ...args, ")");
    return original.apply(this, args);
  };
}

@sealed
class Service {
  @log
  doWork(x: number, y: number): number {
    return x + y;
  }
}

// ===================== Namespaces & Module Augmentation =====================
namespace Geometry {
  export const PI = 3.14159;
  export interface Shape {
    area(): number;
  }
  export class Circle implements Shape {
    constructor(public radius: number) {}
    area() {
      return PI * this.radius ** 2;
    }
  }
}

// Ambient declaration example (for syntax highlighting only)
declare module "fake-module" {
  export function fake(): void;
}

// Module augmentation example
declare global {
  interface Array<T> {
    first(): T | undefined;
  }
}

if (!Array.prototype.first) {
  Array.prototype.first = function <T>(this: T[]): T | undefined {
    return this[0];
  };
}

// ===================== Symbols, Iterables, Sets, Maps =====================
const REGISTRY = new Map<string, unknown>();
const TAG = Symbol("tag");

const set = new Set<number>([1, 2, 3]);
for (const n of set.values()) {
  REGISTRY.set(String(n), { [TAG]: `#${n}` });
}

// ===================== Type Guards with "in" and instanceof =====================
function activate(x: UnionAB): InterAB {
  if ("id" in x) {
    return { ...x, active: true } as InterAB;
  }
  return { id: "new", active: x.active };
}

// ===================== Indexed Access, Optional Chaining, Nullish Coalescing =====================
interface APIResponse<T> {
  data?: T;
  error?: { message: string };
}

type ErrorMessage = APIResponse<any>["error"]["message"];

const res: APIResponse<{ user: { name: string } }> = {};
const message = res.error?.message ?? "ok";

// ===================== Satisfies Operator =====================
const palette = {
  primary: "#3366ff",
  secondary: "#ff6633",
  error: "#ff3366",
} satisfies Record<string, `#${string}`>;

// ===================== never, exhaustive checks =====================

type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; size: number }
  | { kind: "triangle"; base: number; height: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle":
      return Math.PI * s.radius ** 2;
    case "square":
      return s.size ** 2;
    case "triangle":
      return 0.5 * s.base * s.height;
    default:
      const _exhaustive: never = s;
      return _exhaustive;
  }
}

// ===================== Template Literal Types & Inference =====================

type EventName = `${"on"}${Capitalize<string>}`;

type Getters<T> = {
  [K in keyof T as K extends string
    ? `get${Capitalize<K>}`
    : never]: () => T[K];
};

interface User {
  id: string;
  name: string;
  age?: number;
}

type UserGetters = Getters<User>;

// ===================== This parameter & Call signatures =====================

function click(this: HTMLElement, ev: MouseEvent) {
  // intentionally empty – for highlighting
}

interface Callable {
  (x: number): number;
  displayName?: string;
}

const callable: Callable = (x) => x * 2;
callable.displayName = "doubler";

callable();

// ===================== JSX Types (ambient) =====================

declare global {
  namespace JSX {
    interface IntrinsicElements {
      div: any;
      span: any;
    }
  }
}

// ===================== Sample Usage =====================
(async () => {
  const bx = new Box("b1", "value");
  console.log(bx.describe());
  console.log(new Geometry.Circle(2).area());
  console.log(activate({ id: "1" }).active);
  console.log(over(123), over("abc"));
  const g = idGen(10);
  g.next();
  g.next(true);
  console.log(palette.primary, message, color, perms);
  assertIsDefined(user.id);
  if (isString(str)) console.log(str.toUpperCase());
})();
