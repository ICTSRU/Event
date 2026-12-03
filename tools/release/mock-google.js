// Local test double for Google OAuth + Apps Script API + web app (used only when MOCK=1)
'use strict';
const state = { content: null, versions: 0, deps: {}, calls: [], live: null };
const acc = files => JSON.parse(files.find(f => f.name === 'appsscript').source).webapp.access;
const res = (status, obj) => ({ ok: status < 400, status, json: async () => obj, text: async () => JSON.stringify(obj) });
exports.state = state;
exports.fetch = async (url, o = {}) => {
  const m = (o.method || 'GET'), u = String(url);
  state.calls.push(m + ' ' + u.replace(/projects\/[^/]+/, 'projects/<id>'));
  if (u.startsWith('https://oauth2.googleapis.com/token')) return res(200, { access_token: 'ya29.mock' });
  if (u.includes('/exec?action=version')) return res(200, { ok: true, version: state.live || process.env.MOCK_LIVE_VERSION || null, recorded: true });
  const body = o.body ? JSON.parse(o.body) : {};
  if (u.endsWith('/content') && m === 'PUT') { state.content = body.files; return res(200, {}); }
  if (u.endsWith('/versions') && m === 'POST') { state.versions++; state.vAccess = state.vAccess || {}; state.vAccess[state.versions] = acc(state.content); state.lastVer = (state.content.find(f => f.name === 'Code').source.match(/APP_VERSION = '([\d.]+)'/) || [])[1]; return res(200, { versionNumber: state.versions }); }
  if (u.includes('/deployments?')) return res(200, { deployments: Object.keys(process.env.MOCK_IDS ? JSON.parse(process.env.MOCK_IDS) : {}).map(id => ({ deploymentId: id })) });
  const dm = /\/deployments\/([^/?]+)$/.exec(u);
  if (dm && m === 'PUT') {
    const v = body.deploymentConfig.versionNumber; state.deps[dm[1]] = v; state.live = state.lastVer;
    return res(200, { deploymentId: dm[1], entryPoints: [{ entryPointType: 'WEB_APP', webApp: { entryPointConfig: { access: state.vAccess[v] } } }] });
  }
  return res(404, { error: { message: 'mock: unexpected ' + m + ' ' + u } });
};
