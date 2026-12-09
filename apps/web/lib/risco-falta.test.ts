import { describe, expect, it } from 'vitest';
import type { Agendamento, StatusAgendamento } from './api/tipos';
import { historicoParaRisco, JANELA_HISTORICO_DIAS, riscoDeFalta } from './risco-falta';

describe('risco de falta (regra simples e explicada, sem IA)', () => {
  it('paciente sem histórico: baixo, sem divisão por zero', () => {
    expect(riscoDeFalta([])).toEqual({ nivel: 'baixo', motivo: 'Sem histórico de consultas' });
  });

  it('nenhuma falta: baixo', () => {
    expect(riscoDeFalta(['atendido', 'atendido'])).toEqual({ nivel: 'baixo', motivo: 'Faltou 0 das últimas 2' });
  });

  it('uma falta: médio', () => {
    expect(riscoDeFalta(['atendido', 'faltou', 'atendido'])).toEqual({ nivel: 'medio', motivo: 'Faltou 1 das últimas 3' });
  });

  it('só olha as 5 últimas concluídas: faltas antigas não contam', () => {
    expect(riscoDeFalta(['faltou', 'faltou', 'atendido', 'atendido', 'atendido', 'atendido', 'atendido'])).toEqual({
      nivel: 'baixo',
      motivo: 'Faltou 0 das últimas 5',
    });
  });

  it('duas ou mais faltas: alto', () => {
    expect(riscoDeFalta(['faltou', 'atendido', 'faltou', 'atendido', 'atendido'])).toEqual({ nivel: 'alto', motivo: 'Faltou 2 das últimas 5' });
  });

  it('cancelada e agendada não são consulta concluída', () => {
    expect(riscoDeFalta(['cancelado', 'agendado'])).toEqual(riscoDeFalta([]));
  });
});

describe('historicoParaRisco (mesma janela em todas as telas)', () => {
  const hoje = new Date(2026, 11, 9, 10);
  const ag = (id: string, pacienteId: string, data: string, hora: string, status: StatusAgendamento): Agendamento => ({
    id, pacienteId, profissionalId: 'r1', tipoId: 't1', data, hora, minutos: 50, status, encaixe: false,
  });

  it('só do paciente, só nos últimos 120 dias, em ordem cronológica', () => {
    const lista = [
      ag('1', 'p1', '2026-12-01', '10:00', 'faltou'),
      ag('2', 'p1', '2026-07-01', '10:00', 'faltou'), // mais de 120 dias: fora
      ag('3', 'p2', '2026-12-02', '10:00', 'faltou'), // outro paciente
      ag('4', 'p1', '2026-11-20', '09:00', 'atendido'),
      ag('5', 'p1', '2026-12-01', '08:00', 'atendido'),
      ag('6', 'p1', '2026-12-20', '08:00', 'agendado'), // futuro: fora
    ];
    expect(historicoParaRisco(lista, 'p1', hoje)).toEqual(['atendido', 'atendido', 'faltou']);
    expect(JANELA_HISTORICO_DIAS).toBe(120);
  });
});
