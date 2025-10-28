// @ts-nocheck

import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  useCallback,
  useReducer,
  createContext,
  useContext,
  Suspense,
  lazy,
  memo,
  forwardRef,
  useImperativeHandle,
  useTransition,
  useDeferredValue,
} from "react";

// ===================== Basic Types & Literals =====================
const HEX = { primary: "#3366ff", danger: "#ff3366" } as const;

type Mode = "light" | "dark";
interface User {
  id: string;
  name: string;
  role?: "admin" | "user";
}

// ===================== Enums & Const Enums =====================
// (const enum will erase in TS compile, still highlights)
const enum Status {
  Idle,
  Loading,
  Success,
  Error,
}

// ===================== Context =====================
interface ThemeCtx {
  mode: Mode;
  toggle(): void;
}
const ThemeContext = createContext<ThemeCtx | null>(null);

// ===================== Error Boundary (class) =====================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: unknown) {
    console.error("Caught:", err);
  }
  render() {
    return this.state.hasError ? (
      <div role="alert">Something went wrong.</div>
    ) : (
      this.props.children
    );
  }
}

// ===================== Lazy Component & Suspense =====================
const LazyThing = lazy(async () => ({
  default: () => <div data-kind="lazy">I was lazily loaded</div>,
}));

// ===================== Render Props =====================
interface TogglerProps {
  initial?: boolean;
  children: (on: boolean, toggle: () => void) => React.ReactNode;
}
const Toggler = ({ initial = false, children }: TogglerProps) => {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((o) => !o), []);
  return <>{children(on, toggle)}</>;
};

// ===================== Higher-Order Component =====================
function withBorder<P>(Comp: React.ComponentType<P>) {
  return (props: P) => (
    <div className="rounded-2xl border p-2">
      <Comp {...props} />
    </div>
  );
}

// ===================== Forward Ref + Imperative Handle =====================
export interface FancyHandle {
  focus(): void;
}
const FancyInput = forwardRef<FancyHandle, { label?: string }>((props, ref) => {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(
    ref,
    () => ({
      focus() {
        inputRef.current?.focus();
      },
    }),
    []
  );
  return (
    <label className="flex items-center gap-2">
      <span className="text-sm opacity-70">{props.label ?? "Label"}</span>
      <input
        ref={inputRef}
        className="rounded border px-2 py-1"
        placeholder="Type here"
      />
    </label>
  );
});

// ===================== Generic Components & Inference =====================
interface ListProps<T> {
  items: T[];
  keyOf?: keyof T;
  render: (item: T, i: number) => React.ReactNode;
}
function List<T extends object>({ items, keyOf, render }: ListProps<T>) {
  return (
    <ul>
      {items.map((item, i) => (
        <li key={String(keyOf ? (item as any)[keyOf] : i)} className="py-1">
          {render(item, i)}
        </li>
      ))}
    </ul>
  );
}

// ===================== Reducer & Discriminated Unions =====================

type CounterAction =
  | { type: "inc"; by?: number }
  | { type: "dec"; by?: number }
  | { type: "reset" };

function counterReducer(state: number, action: CounterAction): number {
  switch (action.type) {
    case "inc":
      return state + (action.by ?? 1);
    case "dec":
      return state - (action.by ?? 1);
    case "reset":
      return 0;
    default: {
      const _never: never = action;
      return state;
    }
  }
}

// ===================== Hooks Kitchen Sink =====================
function useFetch<T = unknown>(
  factory: () => Promise<T>,
  deps: React.DependencyList
): { data?: T; error?: unknown } {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<unknown>();
  useEffect(() => {
    let alive = true;
    factory()
      .then((d) => alive && setData(d))
      .catch(setError);
    return () => {
      alive = false;
    };
  }, deps);
  return { data, error };
}

// ===================== Polymorphic Component (as-prop) =====================

type AsProp<E extends React.ElementType> = {
  as?: E;
} & React.ComponentPropsWithoutRef<E>;
function Button<E extends React.ElementType = "button">(props: AsProp<E>) {
  const { as, children, className, ...rest } = props as any;
  const Comp = (as ?? "button") as React.ElementType;
  return (
    <Comp
      {...rest}
      className={["px-3 py-1 rounded-xl border", className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </Comp>
  );
}

// ===================== Utility Types & satisfies =====================
const SIZES = ["sm", "md", "lg"] as const;
type Size = (typeof SIZES)[number];
const classes = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
} satisfies Record<Size, string>;

// ===================== Portal Example (may no-op in SSR) =====================
const Portal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (typeof document === "undefined") return <>{children}</>; // SSR-safe
  const root = document.getElementById("portal-root") ?? document.body;
  return React.createPortal(children, root);
};

// ===================== Component with Events, Styles & ARIA =====================
interface CardProps {
  title: string;
  onClose?: (ev: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
}
const Card = memo(function Card({
  title,
  onClose,
  style,
  children,
}: React.PropsWithChildren<CardProps>) {
  const [hover, setHover] = useState(false);
  return (
    <section
      style={style}
      data-state={hover ? "hover" : "rest"}
      aria-label={title}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="rounded-2xl border p-4 shadow-sm"
    >
      <header className="mb-2 flex items-center justify-between">
        <h3 className="font-semibold">{title}</h3>
        <button
          onClick={onClose}
          aria-label="Close"
          className="rounded-full border px-2"
        >
          ×
        </button>
      </header>
      <div>{children}</div>
    </section>
  );
});

// ===================== Main Demo =====================
export default function ThemeTortureTSX() {
  const [mode, setMode] = useState<Mode>("light");
  const [count, dispatch] = useReducer(counterReducer, 0);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<FancyHandle>(null);

  const deferredCount = useDeferredValue(count);
  const theme = useMemo<ThemeCtx>(
    () => ({
      mode,
      toggle: () => setMode((m) => (m === "light" ? "dark" : "light")),
    }),
    [mode]
  );

  const onClickInc = useCallback(
    () => startTransition(() => dispatch({ type: "inc" })),
    []
  );

  const { data } = useFetch(async () => ({ ts: Date.now() }), []);

  useLayoutEffect(() => {
    // highlight layout effect
  }, []);

  const users: User[] = [
    { id: "1", name: "Ada", role: "admin" },
    { id: "2", name: "Linus" },
  ];

  const BorderFancy = useMemo(() => withBorder(FancyInput), []);

  return (
    <ThemeContext.Provider value={theme}>
      <ErrorBoundary>
        <div
          className={
            mode === "light"
              ? "bg-white text-black"
              : "bg-neutral-900 text-neutral-100"
          }
        >
          <main className="mx-auto grid max-w-3xl gap-4 p-4">
            <header className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">TSX Theme Torture Test</h1>
              <div className="flex items-center gap-2">
                <Button onClick={() => theme.toggle()}>
                  {mode === "light" ? "Dark" : "Light"} mode
                </Button>
                <Button as="a" href="#" role="link" aria-label="Sample link">
                  Link-style Button
                </Button>
              </div>
            </header>

            <section className="grid gap-2">
              <div className="flex items-center gap-2">
                <Button
                  onClick={onClickInc}
                  className="bg-[color:var(--ok,transparent)]"
                >
                  Increment ({pending ? "…" : count})
                </Button>
                <Button onClick={() => dispatch({ type: "dec", by: 2 })}>
                  Decrement by 2
                </Button>
                <Button onClick={() => dispatch({ type: "reset" })}>
                  Reset
                </Button>
                <Button onClick={() => inputRef.current?.focus()}>
                  Focus input
                </Button>
              </div>
              <div className="text-sm opacity-70">
                Deferred count: {deferredCount}
              </div>
            </section>

            <Card
              title="Refs, forwardRef & imperative handles"
              onClose={() => alert("close")}
            >
              <BorderFancy ref={inputRef} label="Name" />
            </Card>

            <Card title="Lists & Generics">
              <List
                items={users}
                keyOf="id"
                render={(u, i) => (
                  <div className="flex items-center justify-between">
                    <span>
                      {i + 1}. {u.name}
                    </span>
                    <span className="rounded bg-neutral-200 px-2 py-0.5 text-xs dark:bg-neutral-800">
                      {u.role ?? "user"}
                    </span>
                  </div>
                )}
              />
            </Card>

            <Card title="Render props & toggler">
              <Toggler>
                {(on, toggle) => (
                  <div className="flex items-center gap-2">
                    <Button onClick={toggle}>Toggle</Button>
                    <span aria-live="polite">State: {on ? "ON" : "OFF"}</span>
                  </div>
                )}
              </Toggler>
            </Card>

            <Card title="Suspense & lazy" style={{ borderColor: HEX.primary }}>
              <Suspense fallback={<div>Loading lazy…</div>}>
                <LazyThing />
              </Suspense>
            </Card>

            <Card title="Context usage">
              <ThemeConsumerShowcase />
            </Card>

            <Card title="Portal & inline styles">
              <Portal>
                <div
                  style={{ background: HEX.danger, color: "white", padding: 8 }}
                >
                  Portaled toast
                </div>
              </Portal>
            </Card>

            <Card title="Forms & events">
              <FormShowcase />
            </Card>

            <footer className="text-xs opacity-70">
              Status: {Status.Success} • TS clock: {data?.ts ?? "–"}
            </footer>
          </main>
        </div>
      </ErrorBoundary>
    </ThemeContext.Provider>
  );
}

// ===================== Context Consumer =====================
function ThemeConsumerShowcase() {
  const ctx = useContext(ThemeContext);
  if (!ctx) return <em>no context</em>;
  return (
    <div className="flex items-center gap-2">
      <span>Mode from context:</span>
      <code className="rounded bg-neutral-100 px-2 py-0.5 dark:bg-neutral-800">
        {ctx.mode}
      </code>
      <Button onClick={() => ctx.toggle()}>Toggle</Button>
    </div>
  );
}

// ===================== Form & Events Demo =====================
function FormShowcase() {
  const [value, setValue] = useState<string>("");
  const [checks, setChecks] = useState<Record<string, boolean>>({
    a: true,
    b: false,
  });

  const onChange = (ev: React.ChangeEvent<HTMLInputElement>) =>
    setValue(ev.target.value);
  const onCheck = (key: keyof typeof checks) =>
    setChecks((s) => ({ ...s, [key]: !s[key] }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        alert(JSON.stringify({ value, checks }));
      }}
      className="grid gap-2"
    >
      <label className="flex items-center gap-2">
        <span>Text:</span>
        <input
          value={value}
          onChange={onChange}
          placeholder="Edit me"
          className="rounded border px-2 py-1"
        />
      </label>
      <div className="flex items-center gap-4">
        {Object.keys(checks).map((k) => (
          <label key={k} className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={checks[k as keyof typeof checks]}
              onChange={() => onCheck(k as keyof typeof checks)}
            />
            <span>{k}</span>
          </label>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" className={classes.md}>
          Submit
        </Button>
        <Button
          type="reset"
          onClick={() => {
            setValue("");
            setChecks({ a: false, b: false });
          }}
        >
          Reset
        </Button>
      </div>
    </form>
  );
}
