import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ler = (p) => readFileSync(join(process.cwd(), p), 'utf8');
const arquivosApp = () => ['src/main.js', 'src/ui.js', ...readdirSync('src/lib').map((f) => `src/lib/${f}`)];

describe('trava estática do nascimento', () => {
  it('nenhum innerHTML/outerHTML/document.write no código do app', () => {
    for (const arquivo of arquivosApp()) {
      const codigo = ler(arquivo);
      expect(codigo, arquivo).not.toMatch(/\.innerHTML|\.outerHTML|document\.write|insertAdjacentHTML/);
    }
  });

  it('CSP sem frame-ancestors e sem unsafe-inline (A39)', () => {
    const html = ler('index.html');
    const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
    expect(csp).not.toContain('frame-ancestors');
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain("default-src 'self'");
  });

  it('identidade própria: folha de extrato roxa e vermelho de alerta, paleta Armadaine ausente', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('--papel: #ece9f5');
    expect(css).toContain('--tinta: #211433');
    expect(css).toContain('--verde-bandeira: #3b1470');
    expect(css).toContain('--coral: #a1122a');
    expect(css).toContain('--menta: #0e6b4f');
    expect(css.toLowerCase()).not.toContain('#0a1628');
    expect(css.toLowerCase()).not.toContain('#00d4b8');
    expect(css.toLowerCase()).not.toContain('#ffb020');
    expect(css).toContain('.lancamento');
    expect(css).toContain('.data-29');
    expect(css).toContain('.janela-contestacao');
    expect(css).not.toContain('.calendario-dias');
    expect(css).not.toContain('.ticket-prazo');
  });

  it('arquivos de UI dentro do limite de linhas (A88: até 800, ideal até 500)', () => {
    for (const arquivo of ['src/main.js', 'src/ui.js', 'src/styles.css', 'index.html']) {
      expect(ler(arquivo).split('\n').length, arquivo).toBeLessThanOrEqual(800);
    }
  });

  it('sem resíduo do projeto-modelo', () => {
    const proibidos = ['pix-mei-sem-cadastro', 'Pix MEI', 'Sebrae', 'promessa-resgate', 'calendario-dias', 'ticket-prazo', 'barra-meses'];
    for (const arquivo of ['index.html', 'README.md', 'src/main.js', 'src/ui.js', 'src/styles.css', ...arquivosApp()]) {
      const texto = ler(arquivo);
      for (const termo of proibidos) expect(texto, `${arquivo}: ${termo}`).not.toContain(termo);
    }
  });

  it('sem travessão em nenhum material do app', () => {
    for (const arquivo of ['index.html', 'README.md', 'THREAT-MODEL.md', ...arquivosApp()]) {
      expect(ler(arquivo), arquivo).not.toContain('\u2014');
    }
  });

  it('a página nunca pede senha ou CPF e declara que não é oficial', () => {
    const html = ler('index.html');
    expect(html).toContain('nunca pede senha, CPF ou dado bancário');
    expect(html).toContain('sem vínculo com BRB, Banco Central ou qualquer banco');
    expect(html).not.toMatch(/type="password"/);
  });

  it('canário A49 presente no README e no THREAT-MODEL (sem acessar)', () => {
    const padrao = /(?:^|\s)(https:\/\/(?:[a-z0-9-]+\.)?canarytokens\.(?:com|org)\/[^\s]+)(?=\s|$)/m;
    expect(ler('README.md')).toMatch(padrao);
    expect(ler('THREAT-MODEL.md')).toMatch(padrao);
    // Regressao do alerta CodeQL js/regex/missing-regexp-anchor: a URL do
    // canario embutida em host arbitrario nao pode casar com o padrao.
    expect('https://evil.example/?u=https://abc.canarytokens.com/x').not.toMatch(padrao);
    expect('https://abc.canarytokens.com.evil.example/x').not.toMatch(padrao);
  });
});

describe('regressão: nascimento 22/12/2026', () => {
  it('service worker: isShell exato (sem endsWith vazio), shell network-first, cache próprio', () => {
    const sw = ler('public/sw.js');
    expect(sw).not.toContain("endsWith(p.replace('./', ''))");
    expect(sw).toContain("rel === p.replace('./', '')");
    expect(sw).toContain('pix-que-nao-saiu-v1');
    expect(sw).toContain('./observabilidade-ui.js');
    expect(sw).toContain('network-first');
  });

  it('frescor com workflow agendado real (não só no push)', () => {
    const wf = ler('.github/workflows/frescor-dados.yml');
    expect(wf).toContain('schedule:');
    expect(wf).toContain('cron:');
    expect(wf).toContain('npm run check:frescor');
    expect(ler('package.json')).toContain('"check:frescor"');
    expect(ler('.github/workflows/actions.lock')).toContain('frescor-dados.yml');
  });

  it('nenhum parâmetro de URL muda regra, prazo ou veredito', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/get\('hoje'\)|get\('prazo'\)|get\('veredito'\)/);
    }
  });

  it('o app nunca acessa a rede com dado do usuário (sem fetch/XHR)', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon/);
    }
  });

  it('actions.lock tem workflows e dependencies, gitleaks com extend', () => {
    const lock = ler('.github/workflows/actions.lock');
    expect(lock).toContain('workflows:');
    expect(lock).toContain('dependencies:');
    const gitleaks = ler('.gitleaks.toml');
    expect(gitleaks).toContain('[extend]');
    expect(gitleaks).toContain('useDefault = true');
  });
});

describe('regressão AUD-01 22/12/2026: lancamento pendurada, sem esqueleto genérico', () => {
  it('topo desenha folha de extrato com datas-parada de data', () => {
    const html = ler('index.html');
    expect(html).toContain('class="lancamento"');
    expect(html).toContain('lancamento-furo');
    expect(html.match(/class="data-parada /g)).toHaveLength(3);
    expect(html).toContain('data-parada data-29');
    expect(html).toContain('data-parada data-30');
    expect(html).toContain('data-parada data-80');
    expect(html).not.toContain('folha-topo');
    expect(html).not.toContain('cabecalho-interno');
  });

  it('formulário é trilha numerada e resultado é lancamento-veredito com fita', () => {
    const html = ler('index.html');
    expect(html).toContain('class="linhas-extrato"');
    expect(html.match(/class="passo-num"/g)).toHaveLength(9);
    const css = ler('src/styles.css');
    expect(css).toContain('.lancamento-veredito');
    expect(css).toContain('.janela-decorrido');
    expect(css).not.toContain('.grade-campos');
  });

  it('regras declaradas na página com fonte e data', () => {
    const html = ler('index.html');
    expect(html).toContain('comunicado de 30/12/2026');
    expect(html).toContain('30/12/2026');
    expect(html).toContain('envio suspenso');
    expect(html).toContain('29/12/2026');
  });
});
