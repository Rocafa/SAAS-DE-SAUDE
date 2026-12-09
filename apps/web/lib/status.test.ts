import { describe, expect, it } from 'vitest';
import type { StatusAgendamento } from './api/tipos';
import { aparenciaDoStatus } from './status';

describe('aparência do status da consulta (cor sempre com ícone e texto)', () => {
  it.each([
    ['confirmado', 'ok', 'Confirmado'],
    ['atendido', 'ok', 'Atendido'],
    ['agendado', 'atencao', 'Falta confirmar'],
    ['chegou', 'info', 'Chegou'],
    ['em_atendimento', 'info', 'Em atendimento'],
    ['faltou', 'erro', 'Faltou'],
    ['cancelado', 'neutro', 'Cancelado'],
  ] as [StatusAgendamento, string, string][])('%s → tom %s, rótulo "%s"', (status, tom, rotulo) => {
    const a = aparenciaDoStatus(status);
    expect(a.tom).toBe(tom);
    expect(a.rotulo).toBe(rotulo);
    expect(a.icone).toBeDefined();
  });
});
