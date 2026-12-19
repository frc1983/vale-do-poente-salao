// Helpers: token assinado (HMAC) para o síndico + utilidades.
const enc = new TextEncoder();

const b64u = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function assinar(env, texto) {
  const chave = await crypto.subtle.importKey(
    'raw', enc.encode(env.SESSION_SECRET),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', chave, enc.encode(texto)));
}

function igual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export const configurado = (env) => Boolean(env.SESSION_SECRET && env.SINDICO_SENHA);

export async function senhaOk(env, senha) {
  return igual(await assinar(env, 'pw:' + senha), await assinar(env, 'pw:' + env.SINDICO_SENHA));
}

export async function criarToken(env) {
  const exp = String(Date.now() + 12 * 3600 * 1000); // vale 12h
  return exp + '.' + (await assinar(env, 'tk:' + exp));
}

export async function autorizado(request, env) {
  if (!configurado(env)) return false;
  const h = request.headers.get('authorization') || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [exp, sig] = t.split('.');
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return igual(sig, await assinar(env, 'tk:' + exp));
}

export function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export const hojeSP = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
