import { json, autorizado, hojeSP } from '../_auth.js';

const HORARIOS = ['12', '18'];

// Público: lista reservas do mês (?mes=YYYY-MM)
export async function onRequestGet({ request, env }) {
  const mes = new URL(request.url).searchParams.get('mes') || '';
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return json({ erro: 'Mês inválido' }, 400);
  const { results } = await env.DB
    .prepare('SELECT id, data, horario, nome, apto FROM reservas WHERE data LIKE ? ORDER BY data, horario')
    .bind(mes + '-%')
    .all();
  return json({ reservas: results });
}

// Só síndico: cria reserva
export async function onRequestPost({ request, env }) {
  if (!(await autorizado(request, env))) return json({ erro: 'Não autorizado' }, 401);
  let b;
  try { b = await request.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }

  const data = String(b.data || '');
  const horario = String(b.horario || '');
  const nome = String(b.nome || '').trim();
  const apto = String(b.apto || '').trim();

  const dt = new Date(data + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || isNaN(dt) || dt.toISOString().slice(0, 10) !== data)
    return json({ erro: 'Data inválida' }, 400);
  if (data < hojeSP()) return json({ erro: 'Data já passou' }, 400);
  if (!HORARIOS.includes(horario)) return json({ erro: 'Horário inválido' }, 400);
  if (!nome || nome.length > 60) return json({ erro: 'Nome inválido' }, 400);
  if (!apto || apto.length > 10) return json({ erro: 'Apartamento inválido' }, 400);

  try {
    await env.DB
      .prepare('INSERT INTO reservas (data, horario, nome, apto) VALUES (?, ?, ?, ?)')
      .bind(data, horario, nome, apto)
      .run();
  } catch (e) {
    if (/UNIQUE/i.test(String(e.message))) return json({ erro: 'Esse horário já está reservado' }, 409);
    throw e;
  }
  return json({ ok: true }, 201);
}

// Só síndico: cancela reserva (?id=N)
export async function onRequestDelete({ request, env }) {
  if (!(await autorizado(request, env))) return json({ erro: 'Não autorizado' }, 401);
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id < 1) return json({ erro: 'Id inválido' }, 400);
  await env.DB.prepare('DELETE FROM reservas WHERE id = ?').bind(id).run();
  return json({ ok: true });
}
