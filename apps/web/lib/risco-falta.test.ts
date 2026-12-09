import { describe, expect, it } from 'vitest';
import { riscoDeFalta } from './risco-falta';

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
