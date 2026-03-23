import { create } from 'zustand';
import type { ResponseState, TestResult } from '../types';

interface ResponseStore extends ResponseState {
  setResponse: (res: Partial<ResponseState>) => void;
  clearResponse: () => void;
  appendLog: (msg: string) => void;
  setTestResults: (results: TestResult[]) => void;
  setLoading: (loading: boolean) => void;
}

const defaultResponse = (): ResponseState => ({
  status: 0,
  statusText: '',
  time: 0,
  size: 0,
  headers: {},
  body: '',
  consoleLogs: [],
  testResults: [],
  loading: false,
});

export const useResponseStore = create<ResponseStore>((set) => ({
  ...defaultResponse(),

  setResponse: (res) => set((s) => ({ ...s, ...res })),
  clearResponse: () => set(defaultResponse()),
  appendLog: (msg) => set((s) => ({ consoleLogs: [...s.consoleLogs, msg] })),
  setTestResults: (results) => set({ testResults: results }),
  setLoading: (loading) => set({ loading }),
}));
