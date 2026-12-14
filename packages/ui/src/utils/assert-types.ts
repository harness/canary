/**
 * Compile-time guards. Not re-exported from utils/index.ts, so they stay out of the public API.
 *
 * Use `Expect<SameValues<HandWrittenUnion, NonNullable<VariantProps<typeof xVariants>['key']>>>` next to a
 * hand-written union that mirrors a cva variant. `pnpm typecheck` fails when the two lists drift apart.
 */
export type SameValues<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
export type Expect<T extends true> = T
