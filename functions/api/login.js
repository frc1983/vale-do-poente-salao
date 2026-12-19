import { json, configurado, senhaOk, criarToken } from '../_auth.js';

export async function onRequestPost({ request, env }) {
  if (!configurado(env)) return json({ erro: 'Servidor sem configuração' }, 500);
  let b;
  try { b = await request.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
  if (!(await senhaOk(env, String(b.senha || '')))) return json({ erro: 'Senha errada' }, 401);
  return json({ token: await criarToken(env) });
}
