import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { authApi } from '../api/auth';
import { getErrorMessage } from '../api/client';
import { urlsApi } from '../api/urls';

const AuthContext = createContext(null);
const emptyLinks = { urls: null, error: '' };
const linksFreshMs = 30_000;

function showsLinks(path) {
  return /^\/dashboard(?:\/links)?\/?$/i.test(path);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [links, setLinks] = useState(emptyLinks);
  const profileRequest = useRef(null);
  const linksRequest = useRef(null);

  const loadLinks = useCallback((force = false) => {
    const token = localStorage.getItem('linkflow_token');
    if (!token) return;

    const previous = linksRequest.current;
    if (previous?.token === token) {
      if (previous.pending) return previous.pending;
      if (!force && Date.now() - previous.loadedAt < linksFreshMs) return;
    }

    const request = { token, loadedAt: 0, updates: [] };
    linksRequest.current = request;
    setLinks((current) => ({
      urls: previous?.token === token ? current.urls : null,
      error: '',
    }));

    const isCurrent = () =>
      linksRequest.current === request && localStorage.getItem('linkflow_token') === token;
    request.pending = urlsApi.listMyUrls()
      .then((urls) => {
        if (!isCurrent()) return;
        request.loadedAt = Date.now();
        const updatedUrls = request.updates.reduce((items, update) => update(items), urls);
        setLinks({ urls: updatedUrls, error: '' });
      })
      .catch((err) => {
        if (isCurrent()) {
          setLinks((current) => ({ ...current, error: getErrorMessage(err, 'Failed to load links.') }));
        }
      })
      .finally(() => {
        request.pending = null;
        request.updates = [];
      });
    return request.pending;
  }, []);

  const loadProfile = useCallback((token) => {
    if (profileRequest.current?.token === token) return profileRequest.current.pending;
    const request = { token };
    request.pending = authApi.getMe().finally(() => {
      if (profileRequest.current === request) profileRequest.current = null;
    });
    profileRequest.current = request;
    return request.pending;
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('linkflow_token');
    profileRequest.current = null;
    linksRequest.current = null;
    setLinks(emptyLinks);
    setUser(null);
  }, []);

  const sessionToken = user ? localStorage.getItem('linkflow_token') : null;
  const updateLinks = (update) => {
    if (!sessionToken || localStorage.getItem('linkflow_token') !== sessionToken) return;
    const request = linksRequest.current;
    if (request?.token === sessionToken && request.pending) request.updates.push(update);
    setLinks((current) => current.urls ? { ...current, urls: update(current.urls) } : current);
  };

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('linkflow_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = loadProfile(token);
      if (showsLinks(window.location.pathname)) loadLinks();
      const me = await profile;
      if (localStorage.getItem('linkflow_token') === token) setUser(me);
    } catch {
      if (localStorage.getItem('linkflow_token') === token) clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession, loadLinks, loadProfile]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    window.addEventListener('linkflow:unauthorized', clearSession);
    return () => window.removeEventListener('linkflow:unauthorized', clearSession);
  }, [clearSession]);

  const login = async (email, password, destination = '/dashboard') => {
    try {
      const { access_token } = await authApi.login(email, password);
      clearSession();
      localStorage.setItem('linkflow_token', access_token);
      const profile = loadProfile(access_token);
      if (showsLinks(destination)) loadLinks();
      const me = await profile;
      if (localStorage.getItem('linkflow_token') !== access_token) {
        throw new Error('Your session expired. Please log in again.');
      }
      setUser(me);
      return me;
    } catch (err) {
      throw new Error(getErrorMessage(err, 'Invalid email or password'));
    }
  };

  const register = async (email, password) => {
    try {
      await authApi.register(email, password);
      return await login(email, password);
    } catch (err) {
      throw new Error(getErrorMessage(err, 'Registration failed'));
    }
  };

  return (
    <AuthContext.Provider value={{
      user, loading, login, register, logout: clearSession, refreshUser: loadUser,
      links, loadLinks, updateLinks,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export function useMyLinks() {
  const { links, loadLinks, updateLinks } = useAuth();
  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  return {
    urls: links.urls ?? [],
    loading: links.urls === null && !links.error,
    error: links.error,
    loadLinks,
    updateLinks,
  };
}
