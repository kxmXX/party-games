# Components

Shared UI primitives live in `src/components/ui`.

## Button

Source: `src/components/ui/button.tsx`

```tsx
export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-pink-300/70 disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
```

## Panel

Source: `src/components/ui/panel.tsx`

```tsx
export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <section
      className={cn(
        "rounded-lg border border-white/10 bg-zinc-950/62 shadow-[0_24px_80px_rgba(0,0,0,0.36)] backdrop-blur-xl",
        className,
      )}
      {...props}
    />
  );
}
```
