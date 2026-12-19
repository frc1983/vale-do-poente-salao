CREATE TABLE IF NOT EXISTS reservas (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  data      TEXT NOT NULL,                              -- YYYY-MM-DD
  horario   TEXT NOT NULL CHECK (horario IN ('12','18')),
  nome      TEXT NOT NULL,
  apto      TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (data, horario)                                -- impede reserva dupla
);
