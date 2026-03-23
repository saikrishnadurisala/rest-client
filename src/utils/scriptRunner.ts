import type { ResponseState, TestResult } from '../types';

export interface PmContext {
  response: {
    status: number;
    statusText: string;
    time: number;
    body: string;
    json: () => unknown;
    headers: Record<string, string>;
  };
  environment: {
    get: (key: string) => string | undefined;
    set: (key: string, value: string) => void;
  };
  globals: {
    get: (key: string) => string | undefined;
    set: (key: string, value: string) => void;
  };
  variables: Record<string, string>;
  test: (name: string, fn: () => void) => void;
  expect: (actual: unknown) => Assertion;
}

class Assertion {
  constructor(private actual: unknown) {}

  to = {
    equal: (expected: unknown) => {
      if (this.actual !== expected) throw new Error(`Expected ${JSON.stringify(this.actual)} to equal ${JSON.stringify(expected)}`);
    },
    include: (expected: unknown) => {
      if (typeof this.actual === 'string' && !this.actual.includes(String(expected)))
        throw new Error(`Expected string to include ${JSON.stringify(expected)}`);
    },
    be: {
      a: (type: string) => {
        if (typeof this.actual !== type) throw new Error(`Expected ${JSON.stringify(this.actual)} to be a ${type}`);
      },
      ok: () => {
        if (!this.actual) throw new Error(`Expected ${JSON.stringify(this.actual)} to be truthy`);
      },
    },
    have: {
      status: (code: number) => {
        if ((this.actual as ResponseState)?.status !== code)
          throw new Error(`Expected status ${(this.actual as ResponseState)?.status} to equal ${code}`);
      },
    },
  };
}

export interface ScriptRunResult {
  logs: string[];
  testResults: TestResult[];
  envMutations: Record<string, string>;
}

export function runScript(
  script: string,
  response: ResponseState,
  variables: Record<string, string>
): ScriptRunResult {
  const logs: string[] = [];
  const testResults: TestResult[] = [];
  const envMutations: Record<string, string> = {};

  const pm: PmContext = {
    response: {
      status: response.status,
      statusText: response.statusText,
      time: response.time,
      body: response.body,
      json: () => {
        try { return JSON.parse(response.body); } catch { return null; }
      },
      headers: response.headers,
    },
    environment: {
      get: (key) => variables[key],
      set: (key, value) => { envMutations[key] = value; },
    },
    globals: {
      get: (key) => variables[key],
      set: (key, value) => { envMutations[key] = value; },
    },
    variables: { ...variables },
    test: (name, fn) => {
      try {
        fn();
        testResults.push({ name, passed: true });
      } catch (e) {
        testResults.push({ name, passed: false, error: (e as Error).message });
      }
    },
    expect: (actual) => new Assertion(actual) as unknown as ReturnType<PmContext['expect']>,
  };

  const console = {
    log: (...args: unknown[]) => logs.push(args.map(String).join(' ')),
    warn: (...args: unknown[]) => logs.push('[warn] ' + args.map(String).join(' ')),
    error: (...args: unknown[]) => logs.push('[error] ' + args.map(String).join(' ')),
  };

  try {
    // eslint-disable-next-line no-new-func
    new Function('pm', 'console', script)(pm, console);
  } catch (e) {
    logs.push('[script error] ' + (e as Error).message);
  }

  return { logs, testResults, envMutations };
}
