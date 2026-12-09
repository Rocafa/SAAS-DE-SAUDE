/**
 * Sala de espera ao vivo da tela Hoje: as consultas do dia em 4 colunas (a caminho → chegou → em
 * atendimento → concluído), com o tempo de espera e a atenção acesa quando alguém espera demais.
 */
import type { Agendamento, ItemEspera } from './api/tipos';

export type ColunaSala = 'a_caminho' | 'chegou' | 'em_atendimento' | 'concluido';

export interface ItemSala {
  ag: Agendamento;
  /** Minutos desde a hora marcada (0 se ainda não chegou a hora). */
  esperaMin: number;
  atencao: boolean;
}

/** Quem chegou e espera mais que isto acende a atenção. */
export const ESPERA_LONGA_MIN = 15;

function minutosDesde(a: Agendamento, agora: Date): number {
  const [ano, mes, dia] = a.data.split('-').map(Number);
  const [h, m] = a.hora.split(':').map(Number);
  const marcado = new Date(ano!, mes! - 1, dia!, h!, m!);
  return Math.max(0, Math.floor((agora.getTime() - marcado.getTime()) / 60_000));
}

export function montarSala(ags: Agendamento[], agora: Date): Record<ColunaSala, ItemSala[]> {
  const sala: Record<ColunaSala, ItemSala[]> = { a_caminho: [], chegou: [], em_atendimento: [], concluido: [] };
  for (const ag of [...ags].sort((x, y) => x.hora.localeCompare(y.hora))) {
    const espera = minutosDesde(ag, agora);
    switch (ag.status) {
      case 'agendado':
      case 'confirmado':
        sala.a_caminho.push({ ag, esperaMin: espera, atencao: espera > 0 });
        break;
      case 'chegou':
        sala.chegou.push({ ag, esperaMin: espera, atencao: espera > ESPERA_LONGA_MIN });
        break;
      case 'em_atendimento':
        sala.em_atendimento.push({ ag, esperaMin: 0, atencao: false });
        break;
      case 'atendido':
        sala.concluido.push({ ag, esperaMin: 0, atencao: false });
        break;
      default:
        break;
    }
  }
  return sala;
}

/** Quem da lista de espera chamar quando abre uma vaga: quem espera há mais tempo. */
export function sugerirDaEspera(espera: ItemEspera[]): ItemEspera | null {
  if (espera.length === 0) return null;
  return [...espera].sort((a, b) => a.criadoEm.localeCompare(b.criadoEm))[0]!;
}
