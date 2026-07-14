import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { api } from '../api/endpoints';
import { setAccessToken } from '../api/http';

const AppContext = createContext(null);

const SESSION_STORAGE_KEY = 'gomove_session_v1';
const CONSUMED_MAGIC_TOKENS_KEY = 'gomove_consumed_magic_tokens_v1';

const initialFlow = {
  questionnaireAnswers: null,
  planId: null
};

function getQueryParam(url, name) {
  try {
    const query = String(url || '').split('?')[1] || '';
    const params = new URLSearchParams(query);
    return params.get(name);
  } catch (e) {
    const match = String(url || '').match(new RegExp(`[?&]${name}=([^&]+)`));
    return match ? decodeURIComponent(match[1]) : null;
  }
}

function isAuthCallback(url) {
  const value = String(url || '');
  return value.includes('auth/callback') || value.includes('token=');
}

function clearTokenFromBrowserUrl() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;

  try {
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.delete('token');
    window.history.replaceState({}, '', currentUrl.toString());
  } catch (e) {
    // no-op
  }
}

function canUseLocalStorage() {
  return Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage;
}

async function storageSetItem(key, value) {
  if (canUseLocalStorage()) {
    window.localStorage.setItem(key, value);
    return;
  }

  if (typeof SecureStore.setItemAsync === 'function') {
    await SecureStore.setItemAsync(key, value);
  }
}

async function storageGetItem(key) {
  if (canUseLocalStorage()) {
    return window.localStorage.getItem(key);
  }

  if (typeof SecureStore.getItemAsync === 'function') {
    return SecureStore.getItemAsync(key);
  }

  return null;
}

async function storageDeleteItem(key) {
  if (canUseLocalStorage()) {
    window.localStorage.removeItem(key);
    return;
  }

  if (typeof SecureStore.deleteItemAsync === 'function') {
    await SecureStore.deleteItemAsync(key);
  }
}

async function saveSession(session) {
  if (!session?.accessToken || !session?.refreshToken) return;
  await storageSetItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

async function loadSession() {
  const raw = await storageGetItem(SESSION_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch (e) {
    await storageDeleteItem(SESSION_STORAGE_KEY);
    return null;
  }
}

async function clearStoredSession() {
  await storageDeleteItem(SESSION_STORAGE_KEY);
}

async function loadConsumedMagicTokens() {
  const raw = await storageGetItem(CONSUMED_MAGIC_TOKENS_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

async function isMagicTokenConsumed(token) {
  if (!token) return false;
  const consumed = await loadConsumedMagicTokens();
  return consumed.includes(token);
}

async function markMagicTokenConsumed(token) {
  if (!token) return;

  const consumed = await loadConsumedMagicTokens();
  const next = [token, ...consumed.filter((item) => item !== token)].slice(0, 10);
  await storageSetItem(CONSUMED_MAGIC_TOKENS_KEY, JSON.stringify(next));
}

export function AppProvider({ children }) {
  const [route, setRoute] = useState({ name: 'Onboarding', params: {} });
  const [stack, setStack] = useState([]);
  const [session, setSession] = useState({
    user: null,
    accessToken: null,
    refreshToken: null
  });
  const [flow, setFlowState] = useState(initialFlow);
  const [cache, setCache] = useState({});
  const [pendingNext, setPendingNext] = useState('Home');
  const [linkingMessage, setLinkingMessage] = useState('');
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  const sessionRef = useRef(session);
  const isRestoringSessionRef = useRef(isRestoringSession);
  const handledInitialUrlRef = useRef(false);
  const handledUrlRef = useRef(null);
  const handlingMagicTokensRef = useRef(new Set());

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    isRestoringSessionRef.current = isRestoringSession;
  }, [isRestoringSession]);

  function navigate(name, params = {}) {
    setStack((current) => [...current, route]);
    setRoute({ name, params });
  }

  function replace(name, params = {}) {
    setRoute({ name, params });
  }

  function resetTo(name, params = {}) {
    setStack([]);
    setRoute({ name, params });
  }

  function goBack() {
    setStack((current) => {
      if (!current.length) return current;

      const previous = current[current.length - 1];
      setRoute(previous);

      return current.slice(0, -1);
    });
  }

  const setFlow = useCallback((partial) => {
    setFlowState((current) => ({
      ...current,
      ...partial
    }));
  }, []);

  const setCached = useCallback((key, value) => {
    setCache((current) => ({
      ...current,
      [key]: value
    }));
  }, []);

  async function loginWithTokens(data, options = {}) {
    const nextSession = {
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken
    };

    setAccessToken(data.accessToken);
    setSession(nextSession);
    sessionRef.current = nextSession;

    if (options.persist !== false) {
      await saveSession(nextSession);
    }
  }

  async function logout(options = {}) {
    try {
      if (sessionRef.current.refreshToken && options.remote !== false) {
        await api.logout({
          refreshToken: sessionRef.current.refreshToken,
          deviceId: 'expo-dev-client'
        });
      }
    } catch (e) {
      // Clear local session even if remote logout fails.
    }

    setAccessToken(null);

    const emptySession = {
      user: null,
      accessToken: null,
      refreshToken: null
    };

    setSession(emptySession);
    sessionRef.current = emptySession;
    setFlowState(initialFlow);
    setStack([]);

    await clearStoredSession();

    setRoute({
      name: 'Auth',
      params: { next: 'Home' }
    });
  }

  async function restoreSession() {
    setIsRestoringSession(true);

    try {
      const stored = await loadSession();

      if (!stored?.refreshToken) {
        setRoute({ name: 'Onboarding', params: {} });
        return false;
      }

      if (stored.accessToken) {
        setAccessToken(stored.accessToken);

        try {
          const me = await api.me();
          const restored = {
            user: me.user || stored.user,
            accessToken: stored.accessToken,
            refreshToken: stored.refreshToken
          };

          setSession(restored);
          sessionRef.current = restored;
          setRoute({ name: 'Home', params: {} });
          return true;
        } catch (e) {
          // Access token may be expired; fall through to refresh.
        }
      }

      const refreshed = await api.refresh({
        refreshToken: stored.refreshToken
      });

      await loginWithTokens(refreshed);
      setRoute({ name: 'Home', params: {} });
      return true;
    } catch (e) {
      setAccessToken(null);

      const emptySession = {
        user: null,
        accessToken: null,
        refreshToken: null
      };

      setSession(emptySession);
      sessionRef.current = emptySession;
      await clearStoredSession();
      setRoute({ name: 'Onboarding', params: {} });
      return false;
    } finally {
      setIsRestoringSession(false);
    }
  }

  async function handleMagicLinkUrl(url, options = {}) {
    if (!isAuthCallback(url)) return false;

    const token = getQueryParam(url, 'token');
    if (!token) return false;

    if ((isRestoringSessionRef.current && !options.allowWhileRestoring) || sessionRef.current?.accessToken) {
      clearTokenFromBrowserUrl();
      return false;
    }

    if (handledUrlRef.current === url || handlingMagicTokensRef.current.has(token)) {
      return false;
    }

    if (await isMagicTokenConsumed(token)) {
      clearTokenFromBrowserUrl();
      return false;
    }

    handledUrlRef.current = url;
    handlingMagicTokensRef.current.add(token);
    setLinkingMessage('Validando seu link seguro...');

    try {
      const auth = await api.verifyMagicLink({
        token,
        deviceId: 'expo-dev-client'
      });

      await markMagicTokenConsumed(token);
      await loginWithTokens(auth);
      clearTokenFromBrowserUrl();
      setLinkingMessage('');
      setStack([]);
      setRoute({
        name: pendingNext || 'Home',
        params: {}
      });
    } catch (e) {
      await markMagicTokenConsumed(token);
      clearTokenFromBrowserUrl();
      setLinkingMessage(e.message || 'Não foi possível validar o link.');

      if (!sessionRef.current?.accessToken) {
        setRoute({
          name: 'Auth',
          params: {
            next: pendingNext || 'Home',
            error: e.message
          }
        });
      }
    } finally {
      handlingMagicTokensRef.current.delete(token);
    }

    return true;
  }

  useEffect(() => {
    async function boot() {
      const restored = await restoreSession();

      if (handledInitialUrlRef.current) return;
      handledInitialUrlRef.current = true;

      try {
        const url = await Linking.getInitialURL();
        if (url && !restored) {
          await handleMagicLinkUrl(url, { initial: true, allowWhileRestoring: true });
        }
      } catch (e) {
        // no-op
      }
    }

    boot();
  }, []);

  useEffect(() => {
    if (isRestoringSession) return undefined;

    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleMagicLinkUrl(url, { initial: false });
    });

    return () => subscription?.remove?.();
  }, [pendingNext, isRestoringSession]);

  const value = useMemo(() => ({
    route,
    navigate,
    replace,
    resetTo,
    goBack,
    canGoBack: stack.length > 0,

    session,
    loginWithTokens,
    logout,

    flow,
    setFlow,

    cache,
    setCached,

    pendingNext,
    setPendingNext,

    linkingMessage,
    isRestoringSession,
    restoreSession
  }), [
    route,
    stack.length,
    session,
    flow,
    cache,
    pendingNext,
    linkingMessage,
    isRestoringSession
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
