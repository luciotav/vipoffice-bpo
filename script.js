(function capturarUtm() {
  const params = new URLSearchParams(window.location.search);
  const campos = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  campos.forEach((campo) => {
    const valorNaUrl = params.get(campo);
    const input = document.getElementById(campo);
    if (!input) return;
    if (valorNaUrl) {
      try {
        sessionStorage.setItem(campo, valorNaUrl);
      } catch (e) {}
      input.value = valorNaUrl;
    } else {
      let valorSalvo = null;
      try {
        valorSalvo = sessionStorage.getItem(campo);
      } catch (e) {}
      if (valorSalvo) input.value = valorSalvo;
    }
  });

  segmentarPorCampanha(document.getElementById('utm_campaign')?.value);
})();

function segmentarPorCampanha(utmCampaign) {
  if (!utmCampaign) return;

  const hifen = utmCampaign.indexOf('-');
  if (hifen === -1) return;

  const tipo = utmCampaign.slice(0, hifen);
  const temaSlug = utmCampaign.slice(hifen + 1);
  if (!tipo || !temaSlug) return;

  const tema = temaSlug
    .split('-')
    .filter(Boolean)
    .map((palavra) => palavra.charAt(0).toUpperCase() + palavra.slice(1))
    .join(' ');
  if (!tema) return;

  const banner = document.getElementById('hero-continuity');
  const bannerTexto = document.getElementById('hero-continuity-text');
  if (banner && bannerTexto) {
    bannerTexto.textContent = `Sobre o que você viu: ${tema}`;
    banner.hidden = false;
  }

  const ctaTextos = {
    conversao: 'Quero uma proposta agora',
    prova_social: 'Quero um resultado assim',
  };
  const novoCtaTexto = ctaTextos[tipo];
  if (novoCtaTexto) {
    const ctaTexto = document.getElementById('hero-cta-text');
    if (ctaTexto) ctaTexto.textContent = novoCtaTexto;
  }
}

const form = document.querySelector('#lead-form');

form?.addEventListener('submit', () => {
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Enviando…';
});

// Página de leads (visita.html)
(function () {
  const f = document.getElementById('visit-form');
  if (!f) return;
  const p = new URLSearchParams(location.search);
  const sala = p.get('sala') || '';
  f.elements.sala.value = sala;
  f.elements.posicoes.value = p.get('posicoes') || '';
  f.elements.valor_estimado.value = p.get('valor') || '';
  const t = document.getElementById('visit-title');
  const sub = document.getElementById('visit-sub');
  if (sala) {
    t.textContent = 'Agendar visita · ' + sala;
    sub.textContent = [p.get('posicoes'), p.get('valor') && p.get('valor') + '/mês (estimado)'].filter(Boolean).join(' · ');
  }
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach((c) => {
    const v = p.get(c) || (function () { try { return sessionStorage.getItem(c); } catch (e) {} })();
    if (v) f.elements[c].value = v;
  });
  f.elements.data_visita.min = new Date().toISOString().slice(0, 10);
  const fb = f.querySelector('.form-feedback');
  const btn = f.querySelector('button[type="submit"]');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    btn.disabled = true; btn.firstChild.textContent = 'Enviando… ';
    try {
      const r = await fetch('https://formsubmit.co/ajax/lucio@vipoffice.com.br', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(f) });
      if (!r.ok) throw new Error();
      location.href = 'obrigado.html';
    } catch (err) {
      fb.classList.add('erro');
      fb.textContent = 'Não foi possível enviar. Tente de novo ou chame no WhatsApp 11 99283-7065.';
      btn.disabled = false; btn.firstChild.textContent = 'Solicitar visita ';
    }
  });
})();
