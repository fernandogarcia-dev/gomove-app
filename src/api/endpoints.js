import { request } from './http';

export const api = {
  bootstrap: () => request('/app/bootstrap', { auth: false }),

  magicLinks: (body) => request('/auth/magic-links', { method: 'POST', body, auth: false }),
  verifyMagicLink: (body) => request('/auth/magic-links/verify', { method: 'POST', body, auth: false }),
  me: () => request('/auth/me'),
  refresh: (body) => request('/auth/refresh', { method: 'POST', body, auth: false }),
  logout: (body) => request('/auth/logout', { method: 'POST', body }),

  home: () => request('/me/home'),
  profile: () => request('/me/profile'),
  progress: () => request('/me/progress'),

  exercises: (query) => request('/exercises', { query }),
  exerciseById: (id) => request(`/exercises/${id}`),

  createPlanFromQuestionnaire: (body) => request('/plans/from-questionnaire', { method: 'POST', body }),
  plans: () => request('/plans'),
  activePlan: () => request('/plans/active'),
  planById: (id) => request(`/plans/${id}`),
  markCompletion: (planId, body) => request(`/plans/${planId}/completions`, { method: 'POST', body }),

  supportTicket: (body) => request('/support/tickets', { method: 'POST', body })
};
