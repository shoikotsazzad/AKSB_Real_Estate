import "server-only";

// One queue per document, shared by every route in this process (hence globalThis),
// so two saves at the same moment run one after the other instead of overwriting each other.
const g = globalThis as { __aksbLocks?: Map<string, Promise<unknown>> };
const locks = (g.__aksbLocks ??= new Map());

export function withLock<T>(key: string, job: () => Promise<T>): Promise<T> {
  const run = (locks.get(key) ?? Promise.resolve()).then(job, job);
  const tail = run.catch(() => {});
  locks.set(key, tail);
  void tail.then(() => {
    if (locks.get(key) === tail) locks.delete(key);
  });
  return run;
}
