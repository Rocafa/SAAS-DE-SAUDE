/** Os dois lados (clínica e portal) usam a MESMA regra de consulta, sem um importar o outro (#99, R-47a). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const raiz = join(__dirname, '..');
const ler = (f: string) => readFileSync(join(raiz, f), 'utf8');

describe('consulta neutra (lib/consulta.ts)', () => {
  it('não importa nenhum contrato: nem o da clínica nem o do portal', () => {
    expect(ler('lib/consulta.ts')).not.toMatch(/from ['"]@\/(lib\/api|components)\//);
  });

  it('clínica e portal usam o mesmo hook, e nenhum dos dois volta a ter cópia própria', () => {
    for (const f of ['components/app/dados.tsx', 'components/portal/dados-portal.tsx']) {
      const codigo = ler(f);
      expect(codigo, f).toMatch(/useConsultaGenerica\(/);
      expect(codigo, f).not.toMatch(/addEventListener\('online'/);
      expect(codigo, f).not.toMatch(/setTentativa/);
    }
  });
});
