import { vi } from "vitest";

export type MockResult = {
  data: unknown;
  error: { message: string } | null;
};

type GenerationsMock = {
  selectLatest?: MockResult;
  insert?: MockResult;
  update?: MockResult;
};

type SupabaseMockConfig = {
  projects?: MockResult;
  generations?: GenerationsMock;
};

/**
 * Lightweight Supabase client mock for generateProjectPlan tests.
 * Supports the fluent chains used in src/lib/ai/generate.ts.
 */
export function createSupabaseMock(config: SupabaseMockConfig = {}) {
  let table = "";
  let readQuery = false;
  let writeOp: "insert" | "update" | "delete" | null = null;

  function resolveAwaited(): MockResult {
    if (table === "projects") {
      return config.projects ?? { data: null, error: null };
    }

    if (table === "generations") {
      if (writeOp === "insert") {
        return (
          config.generations?.insert ?? {
            data: { id: "generation-test-id" },
            error: null,
          }
        );
      }
      if (writeOp === "update") {
        return config.generations?.update ?? { data: null, error: null };
      }
      if (readQuery) {
        return config.generations?.selectLatest ?? { data: null, error: null };
      }
    }

    if (writeOp === "insert") {
      return { data: { id: "artifact-id" }, error: null };
    }

    return { data: null, error: null };
  }

  const builder: Record<string, unknown> = {};

  const chain = () => builder;

  builder.select = vi.fn(() => {
    readQuery = true;
    return builder;
  });
  builder.insert = vi.fn(() => {
    writeOp = "insert";
    readQuery = false;
    return builder;
  });
  builder.update = vi.fn(() => {
    writeOp = "update";
    readQuery = false;
    return builder;
  });
  builder.delete = vi.fn(() => {
    writeOp = "delete";
    readQuery = false;
    return builder;
  });
  builder.eq = vi.fn(chain);
  builder.order = vi.fn(chain);
  builder.limit = vi.fn(chain);
  builder.in = vi.fn(chain);
  builder.gte = vi.fn(chain);

  builder.maybeSingle = vi.fn(async () => resolveAwaited());
  builder.single = vi.fn(async () => resolveAwaited());

  builder.then = (
    onFulfilled: (value: MockResult) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) => Promise.resolve(resolveAwaited()).then(onFulfilled, onRejected);

  const from = vi.fn((name: string) => {
    table = name;
    readQuery = false;
    writeOp = null;
    return builder;
  });

  return { from, builder };
}
