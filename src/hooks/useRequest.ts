import axios, { AxiosError } from 'axios';
import { useRequestStore } from '../stores/requestStore';
import { useResponseStore } from '../stores/responseStore';
import { useHistoryStore } from '../stores/historyStore';
import { useEnvironmentStore } from '../stores/environmentStore';
import { substituteVariables } from '../utils/variables';
import { runScript } from '../utils/scriptRunner';

export function useRequest() {
  const request = useRequestStore();
  const { setResponse, setLoading, clearResponse } = useResponseStore();
  const addHistory = useHistoryStore((s) => s.addEntry);
  const getActiveVariables = useEnvironmentStore((s) => s.getActiveVariables);

  const sendRequest = async () => {
    const vars = getActiveVariables();
    const sub = (s: string) => substituteVariables(s, vars);

    // Run pre-request script
    let scriptEnvMutations: Record<string, string> = {};
    if (request.preRequestScript.trim()) {
      const emptyResponse = { status: 0, statusText: '', time: 0, size: 0, headers: {}, body: '', consoleLogs: [], testResults: [], loading: false };
      const result = runScript(request.preRequestScript, emptyResponse, vars);
      scriptEnvMutations = result.envMutations;
      setResponse({ consoleLogs: result.logs });
    }

    const mergedVars = { ...vars, ...scriptEnvMutations };

    clearResponse();
    setLoading(true);
    const startTime = Date.now();

    try {
      // Build URL with variable substitution
      const url = sub(request.url);

      // Build headers
      const headers: Record<string, string> = {};
      for (const h of request.headers) {
        if (h.enabled && h.key) headers[sub(h.key)] = sub(h.value);
      }

      // Apply auth
      const auth = request.auth;
      if (auth.type === 'bearer' && auth.bearer) {
        headers['Authorization'] = `Bearer ${sub(auth.bearer)}`;
      } else if (auth.type === 'basic' && auth.username) {
        const creds = btoa(`${sub(auth.username)}:${sub(auth.password ?? '')}`);
        headers['Authorization'] = `Basic ${creds}`;
      } else if (auth.type === 'api-key' && auth.apiKey) {
        if (auth.apiKey.in === 'header') {
          headers[sub(auth.apiKey.key)] = sub(auth.apiKey.value);
        }
      }

      // Build query params
      const params: Record<string, string> = {};
      for (const p of request.params) {
        if (p.enabled && p.key) params[sub(p.key)] = sub(p.value);
      }
      // API key in query
      if (auth.type === 'api-key' && auth.apiKey?.in === 'query') {
        params[sub(auth.apiKey.key)] = sub(auth.apiKey.value);
      }

      // Build body
      let data: unknown = undefined;
      const bodyType = request.body.type;
      if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
        if (bodyType === 'json') {
          headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
          data = sub(request.body.content);
        } else if (bodyType === 'raw') {
          data = sub(request.body.content);
        } else if (bodyType === 'urlencoded') {
          headers['Content-Type'] = 'application/x-www-form-urlencoded';
          const formBody = request.body.urlencoded
            .filter((i) => i.enabled && i.key)
            .map((i) => `${encodeURIComponent(sub(i.key))}=${encodeURIComponent(sub(i.value))}`)
            .join('&');
          data = formBody;
        } else if (bodyType === 'form-data') {
          const formData = new FormData();
          for (const item of request.body.formData) {
            if (item.enabled && item.key) formData.append(sub(item.key), sub(item.value));
          }
          data = formData;
        }
      }

      const response = await axios({
        method: request.method.toLowerCase(),
        url,
        headers,
        params,
        data,
        validateStatus: () => true, // don't throw on 4xx/5xx
        transformResponse: (r) => r, // keep raw string
      });

      const elapsed = Date.now() - startTime;
      const responseHeaders: Record<string, string> = {};
      for (const [k, v] of Object.entries(response.headers)) {
        if (typeof v === 'string') responseHeaders[k] = v;
      }

      const bodyStr = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
      const size = new Blob([bodyStr]).size;

      const responseState: import('../types').ResponseState = {
        status: response.status,
        statusText: response.statusText,
        time: elapsed,
        size,
        headers: responseHeaders,
        body: bodyStr,
        consoleLogs: [],
        testResults: [],
        loading: false,
      };

      // Run test script
      let testLogs: string[] = [];
      if (request.testScript.trim()) {
        const result = runScript(request.testScript, responseState, mergedVars);
        testLogs = result.logs;
        responseState.testResults = result.testResults;
        responseState.consoleLogs = result.logs;
      }

      setResponse(responseState);
      addHistory({ ...request }, response.status, elapsed);

    } catch (err) {
      const elapsed = Date.now() - startTime;
      const axiosErr = err as AxiosError;
      setResponse({
        status: 0,
        statusText: 'Error',
        time: elapsed,
        size: 0,
        headers: {},
        body: axiosErr.message,
        consoleLogs: [],
        testResults: [],
        loading: false,
        error: axiosErr.message,
      });
    }
  };

  return { sendRequest };
}
