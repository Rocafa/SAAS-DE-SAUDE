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

/**
 * Fuso das datas e horas da agenda. A API manda `data`/`hora` no fuso da clínica (contrato em
 * packages/shared); enquanto a clínica não tiver o próprio campo de fuso, vale o de São Paulo.
 */
export const FUSO_PADRAO = 'America/Sao_Paulo';

/** Relógio de parede de `instante` no `fuso`, como milissegundos "UTC" (só para comparar horários). */
function relogioNoFuso(instante: Date, fuso: string): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: fuso, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(instante)
      .map((x) => [x.type, Number(x.value)]),
  ) as Record<string, number>;
  return Date.UTC(p['year']!, p['month']! - 1, p['day']!, p['hour']!, p['minute']!);
}

function minutosDesde(a: Agendamento, agoraNaClinica: number): number {
  const [ano, mes, dia] = a.data.split('-').map(Number);
  const [h, m] = a.hora.split(':').map(Number);
  const marcado = Date.UTC(ano!, mes! - 1, dia!, h!, m!);
  return Math.max(0, Math.floor((agoraNaClinica - marcado) / 60_000));
}

/** `agora` é um instante real; a espera é medida no relógio da clínica (`fuso`), não no do aparelho. */
export function montarSala(ags: Agendamento[], agora: Date, fuso: string = FUSO_PADRAO): Record<ColunaSala, ItemSala[]> {
  const agoraNaClinica = relogioNoFuso(agora, fuso);
  const sala: Record<ColunaSala, ItemSala[]> = { a_caminho: [], chegou: [], em_atendimento: [], concluido: [] };
  for (const ag of [...ags].sort((x, y) => x.hora.localeCompare(y.hora))) {
    const espera = minutosDesde(ag, agoraNaClinica);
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
