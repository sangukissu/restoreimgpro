/**
 * Creates `create()` on first property access instead of at import time.
 *
 * Next.js imports every route module while building ("collecting page data").
 * Cloudflare's build machine only has build variables, not runtime secrets, so
 * a client built at import time from a secret crashes the build. Wrapping it
 * here keeps the same `client.method()` call sites and defers the secret read
 * to the first real request.
 */
export function lazy<T extends object>(create: () => T): T {
  let instance: T | undefined
  return new Proxy({} as T, {
    get(_target, prop) {
      instance ??= create()
      const value = Reflect.get(instance, prop, instance)
      return typeof value === "function" ? value.bind(instance) : value
    },
  })
}
