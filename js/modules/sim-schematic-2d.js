/**
 * js/modules/sim-schematic-2d.js
 * Sơ đồ mô hình 2D SVG đồng bộ thời gian thực, bảng chỉ số tối giản,
 * tab Tổng quan & tab Toán học (bảng so sánh + thế số từng bước)
 * lấy cảm hứng từ bố cục Electronics 101.
 */

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getPalette() {
  const isDark = typeof document !== 'undefined' && document.documentElement?.dataset?.theme === 'dark';
  return isDark
    ? {
        bg: '#0f172a',
        grid: '#1e293b',
        ink: '#e2e8f0',
        muted: '#94a3b8',
        wire: '#38bdf8',
        teal: '#2dd4bf',
        tealSoft: 'rgba(45, 212, 191, 0.16)',
        amber: '#facc15',
        orange: '#fb923c',
        red: '#f87171',
        blue: '#60a5fa',
        green: '#4ade80',
        purple: '#c084fc',
        surface: '#1e293b'
      }
    : {
        bg: '#faf6ee',
        grid: '#eae2d3',
        ink: '#1b2432',
        muted: '#64748b',
        wire: '#0284c7',
        teal: '#0d9488',
        tealSoft: '#ccfbf1',
        amber: '#eab308',
        orange: '#ea580c',
        red: '#dc2626',
        blue: '#2563eb',
        green: '#16a34a',
        purple: '#9333ea',
        surface: '#ffffff'
      };
}

function svgFrame(body, c, extraAttrs = '') {
  return `<svg class="e101-svg" viewBox="0 0 360 190" role="img" ${extraAttrs} xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="360" height="190" rx="10" fill="${c.bg}" />
    <g stroke="${c.grid}" stroke-width="1">
      <line x1="0" y1="38" x2="360" y2="38"/><line x1="0" y1="76" x2="360" y2="76"/>
      <line x1="0" y1="114" x2="360" y2="114"/><line x1="0" y1="152" x2="360" y2="152"/>
      <line x1="60" y1="0" x2="60" y2="190"/><line x1="120" y1="0" x2="120" y2="190"/>
      <line x1="180" y1="0" x2="180" y2="190"/><line x1="240" y1="0" x2="240" y2="190"/>
      <line x1="300" y1="0" x2="300" y2="190"/>
    </g>
    ${body}
  </svg>`;
}

function arrowMarkerDefs(c) {
  return `<defs>
    <marker id="arw-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${c.ink}"/></marker>
    <marker id="arw-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${c.teal}"/></marker>
    <marker id="arw-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${c.red}"/></marker>
    <marker id="arw-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${c.green}"/></marker>
    <marker id="arw-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${c.blue}"/></marker>
    <marker id="arw-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${c.orange}"/></marker>
    <marker id="arw-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${c.purple}"/></marker>
    <marker id="arw-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${c.amber}"/></marker>
  </defs>`;
}

function drawCircuit2D(p, t, c) {
  const mode = p.mode || 'ohm';

  if (mode === 'conductor') {
    const matLabels = { copper: 'Đồng (0.2 Ω)', steel: 'Kẹp thép (1.5 Ω)', graphite: 'Ruột chì (18 Ω)', wood: 'Gỗ khô (∞ Ω)', rubber: 'Tẩy cao su (∞ Ω)' };
    const matColors = { copper: '#d97706', steel: '#94a3b8', graphite: '#334155', wood: '#a16207', rubber: '#f48fb1' };
    const isIns = Boolean(t?.isInsulator);
    const bright = Math.max(0, Math.min(1, (Number(t?.brightness) || 0) / 100));
    const bulbFill = !isIns && bright > 0.02 ? `rgba(250, 204, 21, ${0.3 + bright * 0.7})` : c.surface;
    return svgFrame(`
      ${arrowMarkerDefs(c)}
      <path d="M60 86 V42 H132 M228 42 H300 V152 H60 V113" fill="none" stroke="${c.ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="48" y1="86" x2="72" y2="86" stroke="${c.ink}" stroke-width="2.5"/>
      <line x1="54" y1="95" x2="66" y2="95" stroke="${c.ink}" stroke-width="4"/>
      <line x1="48" y1="104" x2="72" y2="104" stroke="${c.ink}" stroke-width="2.5"/>
      <line x1="54" y1="113" x2="66" y2="113" stroke="${c.ink}" stroke-width="4"/>
      <text x="36" y="103" text-anchor="end" font-size="10.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">3 V</text>
      <g data-action="cycle-material" class="e101-svg-hotspot" role="button" tabindex="0" style="cursor:pointer;">
        <rect x="128" y="20" width="104" height="44" rx="10" fill="${isIns ? 'rgba(220,38,38,0.1)' : c.tealSoft}" stroke="${isIns ? c.red : c.teal}" stroke-width="1.6" stroke-dasharray="${isIns ? '4 2' : ''}"/>
        <rect x="142" y="34" width="76" height="16" rx="3" fill="${matColors[p.material] || '#f48fb1'}" stroke="${c.ink}" stroke-width="1.6"/>
        <text x="180" y="76" text-anchor="middle" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${isIns ? c.red : c.teal}">${esc(matLabels[p.material] || 'Tẩy cao su')}</text>
      </g>
      ${!isIns ? `<line x1="88" y1="42" x2="118" y2="42" stroke="${c.teal}" stroke-width="2.2" marker-end="url(#arw-teal)"/>
        <text x="103" y="33" text-anchor="middle" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.teal}">${t?.ImA ?? 0} mA</text>`
        : `<text x="103" y="33" text-anchor="middle" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.muted}">0 mA</text>`}
      ${!isIns && bright > 0.02 ? `<circle cx="300" cy="98" r="${14 + bright * 12}" fill="#fde047" opacity="${0.22 + bright * 0.25}"/>` : ''}
      <circle cx="300" cy="98" r="15" fill="${bulbFill}" stroke="${c.ink}" stroke-width="2"/>
      <line x1="291" y1="89" x2="309" y2="107" stroke="${c.ink}" stroke-width="1.8"/>
      <line x1="309" y1="89" x2="291" y2="107" stroke="${c.ink}" stroke-width="1.8"/>
      <text x="180" y="178" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Bấm mẫu vật ở giữa để đổi: Đồng · Thép · Ruột chì · Gỗ · Cao su</text>
    `, c, 'aria-label="Sơ đồ thử vật dẫn và cách điện 2D"');
  }

  if (mode === 'dual-bulb') {
    const closed = Boolean(p.switchClosed);
    const par = p.topology === 'parallel';
    const rem = Boolean(p.bulb1Removed);
    const b1 = Math.max(0, Math.min(1, (Number(t?.brightness) || 0) / 100));
    const b2 = Math.max(0, Math.min(1, (Number(t?.brightness2) || 0) / 100));
    const f1 = !rem && closed && b1 > 0.02 ? `rgba(250, 204, 21, ${0.3 + b1 * 0.7})` : c.surface;
    const f2 = closed && b2 > 0.02 ? `rgba(250, 204, 21, ${0.3 + b2 * 0.7})` : c.surface;
    const swBlade = closed
      ? `<line x1="154" y1="152" x2="206" y2="152" stroke="${c.teal}" stroke-width="3"/>`
      : `<line x1="154" y1="152" x2="198" y2="136" stroke="${c.red}" stroke-width="3"/>`;
    return svgFrame(`
      ${arrowMarkerDefs(c)}
      <path d="M60 86 V42 H300 V152 H206 M154 152 H60 V113" fill="none" stroke="${c.ink}" stroke-width="2.2"/>
      ${par ? `<line x1="60" y1="92" x2="300" y2="92" stroke="${c.wire}" stroke-width="2"/>` : ''}
      <line x1="48" y1="86" x2="72" y2="86" stroke="${c.ink}" stroke-width="2.5"/>
      <line x1="54" y1="95" x2="66" y2="95" stroke="${c.ink}" stroke-width="4"/>
      <line x1="48" y1="104" x2="72" y2="104" stroke="${c.ink}" stroke-width="2.5"/>
      <line x1="54" y1="113" x2="66" y2="113" stroke="${c.ink}" stroke-width="4"/>
      <text x="36" y="103" text-anchor="end" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">${p.voltage} V</text>
      <g data-action="toggle-bulb1" class="e101-svg-hotspot" role="button" tabindex="0" style="cursor:pointer;">
        <circle cx="${par ? 180 : 140}" cy="42" r="14" fill="${f1}" stroke="${rem ? c.red : c.ink}" stroke-width="2" stroke-dasharray="${rem ? '4 2' : ''}"/>
        <text x="${par ? 180 : 140}" y="22" text-anchor="middle" font-size="9.5" font-weight="700" fill="${rem ? c.red : c.ink}">${rem ? 'Đèn 1 (Tháo)' : 'Đèn 1'}</text>
      </g>
      <circle cx="${par ? 180 : 225}" cy="${par ? 92 : 42}" r="14" fill="${f2}" stroke="${c.ink}" stroke-width="2"/>
      <text x="${par ? 180 : 225}" y="${par ? 118 : 22}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${c.ink}">Đèn 2 (${t?.brightness2 ?? 0}%)</text>
      <g data-action="toggle-switch" class="e101-svg-hotspot" role="button" tabindex="0" style="cursor:pointer;">
        <circle cx="154" cy="152" r="3.5" fill="${c.surface}" stroke="${c.ink}" stroke-width="2"/>
        <circle cx="206" cy="152" r="3.5" fill="${c.surface}" stroke="${c.ink}" stroke-width="2"/>
        ${swBlade}
      </g>
      <text x="180" y="178" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">${par ? 'Mạch 2 đèn song song' : 'Mạch 2 đèn nối tiếp'} · I = ${t?.I ?? 0} A (bấm Đèn 1 để tháo)</text>
    `, c, 'aria-label="Sơ đồ 2 bóng đèn nối tiếp và song song 2D"');
  }

  if (mode === 'cells') {
    const cfg = p.cellConfig || 'parallel';
    const bright = Math.max(0, Math.min(1, (Number(t?.brightness) || 0) / 100));
    const bulbFill = p.switchClosed && bright > 0.02 ? `rgba(250, 204, 21, ${0.3 + bright * 0.7})` : c.surface;
    const drawCellSym = (x, y, lbl) => `
      <line x1="${x - 10}" y1="${y - 6}" x2="${x + 10}" y2="${y - 6}" stroke="${c.ink}" stroke-width="2.4"/>
      <line x1="${x - 5}" y1="${y + 2}" x2="${x + 5}" y2="${y + 2}" stroke="${c.ink}" stroke-width="3.6"/>
      <text x="${x - 14}" y="${y + 2}" text-anchor="end" font-size="9" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">${lbl}</text>`;
    const cellBlock = cfg === 'series'
      ? `${drawCellSym(74, 78, '1.5V')}${drawCellSym(74, 114, '1.5V')}<line x1="74" y1="80" x2="74" y2="108" stroke="${c.ink}" stroke-width="2"/>`
      : cfg === 'parallel'
        ? `<path d="M56 72 H104 M56 122 H104" stroke="${c.ink}" stroke-width="2"/>
           <line x1="56" y1="72" x2="56" y2="91" stroke="${c.ink}" stroke-width="2"/><line x1="56" y1="99" x2="56" y2="122" stroke="${c.ink}" stroke-width="2"/>
           <line x1="104" y1="72" x2="104" y2="91" stroke="${c.ink}" stroke-width="2"/><line x1="104" y1="99" x2="104" y2="122" stroke="${c.ink}" stroke-width="2"/>
           ${drawCellSym(56, 97, '1.5V')}${drawCellSym(104, 97, '1.5V')}`
        : `${drawCellSym(74, 97, '1.5V')}`;
    return svgFrame(`
      ${arrowMarkerDefs(c)}
      <path d="M74 72 V42 H292 V152 H74 V122" fill="none" stroke="${c.ink}" stroke-width="2.2"/>
      <g data-action="cycle-cell-config" class="e101-svg-hotspot" role="button" tabindex="0" style="cursor:pointer;">
        <rect x="20" y="60" width="106" height="72" rx="10" fill="${c.tealSoft}" stroke="${c.teal}" stroke-width="1.5" opacity="0.72"/>
        ${cellBlock}
      </g>
      ${p.switchClosed ? `<line x1="150" y1="42" x2="195" y2="42" stroke="${c.teal}" stroke-width="2.2" marker-end="url(#arw-teal)"/>
        <text x="172" y="32" text-anchor="middle" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.teal}">${t?.ImA ?? 0} mA</text>` : ''}
      ${p.switchClosed && bright > 0.02 ? `<circle cx="292" cy="97" r="${14 + bright * 12}" fill="#fde047" opacity="${0.22 + bright * 0.25}"/>` : ''}
      <circle cx="292" cy="97" r="15" fill="${bulbFill}" stroke="${c.ink}" stroke-width="2"/>
      <line x1="283" y1="88" x2="301" y2="106" stroke="${c.ink}" stroke-width="1.8"/>
      <line x1="301" y1="88" x2="283" y2="106" stroke="${c.ink}" stroke-width="1.8"/>
      <text x="292" y="130" text-anchor="middle" font-size="9.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">${t?.voltageEff ?? '1.5'} V · ${t?.hours ?? '—'} h</text>
      <text x="180" y="178" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Bấm cụm pin để đổi: 1 Pin · 2 Nối tiếp · 2 Song song</text>
    `, c, 'aria-label="Sơ đồ ghép nguồn pin nối tiếp và song song 2D"');
  }

  if (mode === 'ac-dc') {
    const isAC = p.sourceType !== 'dc';
    const u = Number(t?.uInst) || 0;
    const redOn = u > 0.3;
    const grnOn = isAC && u < -0.3;
    return svgFrame(`
      ${arrowMarkerDefs(c)}
      <path d="M72 78 V42 H292 V152 H72 V116" fill="none" stroke="${c.ink}" stroke-width="2.2"/>
      <line x1="238" y1="42" x2="238" y2="152" stroke="${c.ink}" stroke-width="2"/>
      <g data-action="toggle-ac-dc" class="e101-svg-hotspot" role="button" tabindex="0" style="cursor:pointer;">
        <circle cx="72" cy="97" r="20" fill="${c.tealSoft}" stroke="${c.teal}" stroke-width="2"/>
        <text x="72" y="102" text-anchor="middle" font-size="13" font-weight="800" fill="${c.teal}">${isAC ? '∼' : '⎓'}</text>
        <text x="72" y="132" text-anchor="middle" font-size="9.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">${isAC ? `AC ${p.acFreq}Hz` : 'DC 3V'}</text>
      </g>
      <rect x="132" y="32" width="48" height="20" rx="4" fill="${c.surface}" stroke="${c.ink}" stroke-width="1.8"/>
      <text x="156" y="45" text-anchor="middle" font-size="9.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">220 Ω</text>
      <circle cx="238" cy="97" r="14" fill="${redOn ? '#ef4444' : c.surface}" stroke="${c.ink}" stroke-width="2"/>
      <text x="220" y="101" text-anchor="end" font-size="9.5" font-weight="700" fill="${c.red}">Đỏ</text>
      <circle cx="292" cy="97" r="14" fill="${grnOn ? '#22c55e' : c.surface}" stroke="${c.ink}" stroke-width="2"/>
      <text x="310" y="101" font-size="9.5" font-weight="700" fill="${c.green}">Xanh</text>
      <text x="180" y="178" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">u(t) = ${u >= 0 ? '+' : ''}${u.toFixed(2)} V · ${esc(t?.activeLed || '')} (bấm nguồn đổi AC/DC)</text>
    `, c, 'aria-label="Sơ đồ dòng xoay chiều AC và một chiều DC 2D"');
  }

  const closed = Boolean(p.switchClosed);
  const parallel = p.topology === 'parallel';
  const Ival = Number(t?.I) || 0;
  const bright = Math.max(0, Math.min(1, (Number(t?.brightness) || 0) / 100));
  const flowing = closed && Ival > 0.01;
  const bulbFill = flowing ? `rgba(250, 204, 21, ${0.28 + bright * 0.72})` : c.surface;
  const glowR = flowing ? 14 + bright * 12 : 0;

  const switchBlade = closed
    ? `<line x1="154" y1="42" x2="206" y2="42" stroke="${c.teal}" stroke-width="3" stroke-linecap="round"/>`
    : `<line x1="154" y1="42" x2="198" y2="25" stroke="${c.red}" stroke-width="3" stroke-linecap="round"/>`;

  const switchGroup = `
    <g data-action="toggle-switch" class="e101-svg-hotspot" role="button" tabindex="0" aria-label="Đóng hoặc ngắt công tắc K" style="cursor:pointer;">
      <rect x="142" y="18" width="76" height="44" rx="10" fill="${closed ? c.tealSoft : 'rgba(220,38,38,0.12)'}" stroke="${closed ? c.teal : c.red}" stroke-width="1.5" stroke-dasharray="${closed ? '' : '4 2'}" />
      <circle cx="154" cy="42" r="4" fill="${c.surface}" stroke="${c.ink}" stroke-width="2"/>
      <circle cx="206" cy="42" r="4" fill="${c.surface}" stroke="${c.ink}" stroke-width="2"/>
      ${switchBlade}
      <text x="180" y="75" text-anchor="middle" font-size="10.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${closed ? c.teal : c.red}">K: ${closed ? 'ĐÓNG' : 'NGẮT'}</text>
    </g>`;

  const battery = `
    <line x1="48" y1="86" x2="72" y2="86" stroke="${c.ink}" stroke-width="2.5"/>
    <line x1="54" y1="95" x2="66" y2="95" stroke="${c.ink}" stroke-width="4"/>
    <line x1="48" y1="104" x2="72" y2="104" stroke="${c.ink}" stroke-width="2.5"/>
    <line x1="54" y1="113" x2="66" y2="113" stroke="${c.ink}" stroke-width="4"/>
    <text x="38" y="84" text-anchor="end" font-size="11" font-weight="700" fill="${c.red}">+</text>
    <text x="38" y="120" text-anchor="end" font-size="12" font-weight="700" fill="${c.blue}">−</text>
    <text x="36" y="103" text-anchor="end" font-size="10.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">${p.voltage} V</text>`;

  const flowArrows = flowing
    ? `<line x1="92" y1="42" x2="122" y2="42" stroke="${c.teal}" stroke-width="2.2" marker-end="url(#arw-teal)"/>
       <text x="106" y="33" text-anchor="middle" font-size="10.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.teal}">${t.I} A</text>
       <line x1="200" y1="152" x2="165" y2="152" stroke="${c.teal}" stroke-width="2.2" marker-end="url(#arw-teal)"/>`
    : `<text x="106" y="33" text-anchor="middle" font-size="10.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.muted}">0.00 A</text>`;

  if (parallel) {
    return svgFrame(`
      ${arrowMarkerDefs(c)}
      <path d="M60 86 V42 H154 M206 42 H300 V152 H60 V113" fill="none" stroke="${c.ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="242" y1="42" x2="242" y2="152" stroke="${c.ink}" stroke-width="2.2"/>
      ${battery}
      ${switchGroup}
      ${flowArrows}
      <rect x="230" y="76" width="24" height="44" rx="4" fill="${c.surface}" stroke="${c.ink}" stroke-width="2"/>
      <text x="223" y="96" text-anchor="end" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">R</text>
      <text x="223" y="109" text-anchor="end" font-size="9.5" font-family="IBM Plex Mono, monospace" fill="${c.muted}">${p.resistance} Ω</text>
      ${glowR > 0 ? `<circle cx="300" cy="98" r="${glowR}" fill="#fde047" opacity="${0.22 + bright * 0.25}"/>` : ''}
      <circle cx="300" cy="98" r="15" fill="${bulbFill}" stroke="${c.ink}" stroke-width="2"/>
      <line x1="291" y1="89" x2="309" y2="107" stroke="${c.ink}" stroke-width="1.8"/>
      <line x1="309" y1="89" x2="291" y2="107" stroke="${c.ink}" stroke-width="1.8"/>
      <text x="322" y="95" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">Đèn</text>
      <text x="322" y="108" font-size="9.5" font-family="IBM Plex Mono, monospace" fill="${c.muted}">${p.bulbResistance} Ω</text>
      <text x="180" y="176" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Mắc song song · U = ${t?.Uout ?? p.voltage} V (bấm công tắc K để đóng/ngắt)</text>
    `, c, 'aria-label="Sơ đồ mạch điện song song 2D"');
  }

  return svgFrame(`
    ${arrowMarkerDefs(c)}
    <path d="M60 86 V42 H154 M206 42 H300 V152 H60 V113" fill="none" stroke="${c.ink}" stroke-width="2.2" stroke-linejoin="round"/>
    ${battery}
    ${switchGroup}
    ${flowArrows}
    ${glowR > 0 ? `<circle cx="300" cy="98" r="${glowR}" fill="#fde047" opacity="${0.22 + bright * 0.25}"/>` : ''}
    <circle cx="300" cy="98" r="15" fill="${bulbFill}" stroke="${c.ink}" stroke-width="2"/>
    <line x1="291" y1="89" x2="309" y2="107" stroke="${c.ink}" stroke-width="1.8"/>
    <line x1="309" y1="89" x2="291" y2="107" stroke="${c.ink}" stroke-width="1.8"/>
    <text x="322" y="95" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">Đèn</text>
    <text x="322" y="108" font-size="9.5" font-family="IBM Plex Mono, monospace" fill="${c.muted}">${p.bulbResistance} Ω</text>
    <rect x="218" y="140" width="54" height="24" rx="4" fill="${c.surface}" stroke="${c.ink}" stroke-width="2"/>
    <text x="245" y="156" text-anchor="middle" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">${p.resistance} Ω</text>
    <text x="180" y="180" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Mắc nối tiếp · P<tspan dy="2" font-size="7.5">đèn</tspan><tspan dy="-2"> = ${t?.Pbulb ?? 0} W (bấm công tắc K để đóng/ngắt)</tspan></text>
  `, c, 'aria-label="Sơ đồ mạch điện nối tiếp 2D"');
}

function drawProjectile2D(p, t, c) {
  const rad = (p.angle * Math.PI) / 180;
  const g = Math.max(0.5, Number(p.g) || 9.81);
  const h0 = Math.max(0, Number(p.h0) || 0);
  const v0 = Math.max(1, Number(p.v0) || 20);
  const range = Math.max(1, Number(t?.range) || 10);
  const hMax = Math.max(h0 + 1, Number(t?.maxHeight) || 5);

  const trace = (dragVal) => {
    let x = 0, y = h0, vx = v0 * Math.cos(rad), vy = v0 * Math.sin(rad);
    const pts = [{ x, y }];
    const tEst = (v0 * Math.sin(rad) + Math.sqrt((v0 * Math.sin(rad)) ** 2 + 2 * g * h0)) / g;
    const dt = Math.max(0.015, (tEst * 1.15) / 260);
    for (let i = 0; i < 400; i++) {
      const prevX = x, prevY = y;
      const spd = Math.hypot(vx, vy);
      vx += -dragVal * spd * vx * dt;
      vy += (-g - dragVal * spd * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      if (y <= 0 && (i > 0 || vy <= 0)) {
        const frac = Math.max(0, Math.min(1, prevY / Math.max(1e-6, prevY - y)));
        pts.push({ x: prevX + (x - prevX) * frac, y: 0 });
        break;
      }
      pts.push({ x, y });
    }
    return pts;
  };

  const mainPts = trace(Number(p.drag) || 0);
  const vacPts = p.drag > 0 ? trace(0) : null;
  const maxX = Math.max(range, vacPts ? vacPts[vacPts.length - 1].x : range, 10);
  const maxY = Math.max(hMax, vacPts ? Math.max(...vacPts.map(pt => pt.y)) : hMax, 5);

  const sx = (x) => 44 + (x / maxX) * 282;
  const sy = (y) => 152 - (y / maxY) * 114;
  const toPath = (pts) => pts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`).join(' ');

  const xNum = t?.x !== undefined && Number.isFinite(Number(t.x)) ? Number(t.x) : 0;
  const yNum = t?.y !== undefined && Number.isFinite(Number(t.y)) ? Number(t.y) : h0;
  const bx = sx(xNum);
  const by = sy(yNum);
  const vLen = 24;
  const vxN = Number(t?.vx) || 0;
  const vyN = Number(t?.vy) || 0;
  const spdN = Math.hypot(vxN, vyN) || 1;
  const vEndX = bx + (vxN / spdN) * vLen;
  const vEndY = by - (vyN / spdN) * vLen;

  return svgFrame(`
    ${arrowMarkerDefs(c)}
    <line x1="36" y1="152" x2="342" y2="152" stroke="${c.ink}" stroke-width="2" marker-end="url(#arw-ink)"/>
    <line x1="44" y1="158" x2="44" y2="20" stroke="${c.ink}" stroke-width="2" marker-end="url(#arw-ink)"/>
    <text x="344" y="144" text-anchor="end" font-size="10" font-weight="700" fill="${c.muted}">x (m)</text>
    <text x="35" y="24" text-anchor="end" font-size="10" font-weight="700" fill="${c.muted}">y</text>
    <rect x="34" y="${sy(h0).toFixed(1)}" width="14" height="${(152 - sy(h0)).toFixed(1)}" fill="${c.muted}" opacity="0.55" rx="2"/>
    ${vacPts ? `<path d="${toPath(vacPts)}" fill="none" stroke="${c.muted}" stroke-width="1.6" stroke-dasharray="5 3" opacity="0.7"/>` : ''}
    <path d="${toPath(mainPts)}" fill="none" stroke="${c.wire}" stroke-width="2.6"/>
    <path d="M44 ${sy(h0).toFixed(1)} h28 M64 ${sy(h0).toFixed(1)} A 20 20 0 0 0 ${(44 + 20 * Math.cos(rad)).toFixed(1)} ${(sy(h0) - 20 * Math.sin(rad)).toFixed(1)}" fill="none" stroke="${c.teal}" stroke-width="1.6"/>
    <text x="74" y="${(sy(h0) - 6).toFixed(1)}" font-size="9.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.teal}">θ=${p.angle}°</text>
    <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${vEndX.toFixed(1)}" y2="${vEndY.toFixed(1)}" stroke="${c.amber}" stroke-width="2.2" marker-end="url(#arw-amber)"/>
    <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${Math.min(150, by + 22).toFixed(1)}" stroke="${c.red}" stroke-width="2" marker-end="url(#arw-red)"/>
    <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5.5" fill="${c.orange}" stroke="${c.ink}" stroke-width="1.6"/>
    <circle cx="${sx(range).toFixed(1)}" cy="152" r="4.5" fill="${c.green}" stroke="${c.ink}" stroke-width="1.4"/>
    <text x="${Math.min(312, Math.max(70, sx(range))).toFixed(1)}" y="174" text-anchor="middle" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">R=${t?.range ?? '—'}m</text>
    <text x="188" y="24" text-anchor="middle" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.wire}">H<tspan dy="2" font-size="7.5">max</tspan><tspan dy="-2">=${t?.maxHeight ?? '—'}m · g=${p.g} m/s²</tspan></text>
  `, c, 'aria-label="Sơ đồ quỹ đạo ném xiên 2D"');
}

function drawFbd2D(p, t, c) {
  const deg = Math.max(5, Math.min(60, Number(p.angle) || 30));
  const rad = (deg * Math.PI) / 180;
  const x0 = 290, y0 = 158;
  const run = 210 * Math.cos(rad);
  const rise = 210 * Math.sin(rad);
  const xTop = x0 - run, yTop = y0 - rise;
  const midX = (xTop + x0) / 2, midY = (yTop + y0) / 2;
  const nx = Math.sin(rad), ny = -Math.cos(rad);
  const bx = midX + nx * 16, by = midY + ny * 16;
  const Pval = Number(t?.P) || 49;
  const scale = 52 / Math.max(15, Pval);
  const lP = Math.max(24, Pval * scale);
  const lN = Math.max(20, (Number(t?.N) || 0) * scale);
  const lPx = Math.max(14, (Number(t?.Px) || 0) * scale);
  const lPy = Math.max(14, (Number(t?.Py) || 0) * scale);
  const lF = Math.max(14, (Number(t?.Fms) || 0) * scale);
  const tx = Math.cos(rad), ty = Math.sin(rad);

  const comp = p.showComponents
    ? `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${(bx + tx * lPx).toFixed(1)}" y2="${(by + ty * lPx).toFixed(1)}" stroke="${c.orange}" stroke-width="2.2" marker-end="url(#arw-orange)"/>
       <text x="${(bx + tx * lPx + 8).toFixed(1)}" y="${(by + ty * lPx + 3).toFixed(1)}" font-size="9.5" font-weight="700" fill="${c.orange}">Px</text>
       <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${(bx - nx * lPy).toFixed(1)}" y2="${(by - ny * lPy).toFixed(1)}" stroke="${c.amber}" stroke-width="2" stroke-dasharray="4 2" marker-end="url(#arw-amber)"/>
       <text x="${(bx - nx * lPy - 12).toFixed(1)}" y="${(by - ny * lPy + 10).toFixed(1)}" font-size="9.5" font-weight="700" fill="${c.amber}">Py</text>`
    : '';

  return svgFrame(`
    ${arrowMarkerDefs(c)}
    <polygon points="${xTop.toFixed(1)},${yTop.toFixed(1)} ${xTop.toFixed(1)},${y0} ${x0},${y0}" fill="rgba(200,149,99,0.28)" stroke="${c.ink}" stroke-width="2" stroke-linejoin="round"/>
    <g transform="translate(${bx.toFixed(1)},${by.toFixed(1)}) rotate(${deg})">
      <rect x="-18" y="-14" width="36" height="28" rx="3" fill="${c.blue}" stroke="${c.ink}" stroke-width="2"/>
      <text x="0" y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${p.mass}kg</text>
    </g>
    <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(by + lP).toFixed(1)}" stroke="${c.red}" stroke-width="2.5" marker-end="url(#arw-red)"/>
    <text x="${(bx + 7).toFixed(1)}" y="${(by + lP + 3).toFixed(1)}" font-size="10" font-weight="700" fill="${c.red}">P=${t?.P ?? 0}N</text>
    <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${(bx + nx * lN).toFixed(1)}" y2="${(by + ny * lN).toFixed(1)}" stroke="${c.green}" stroke-width="2.5" marker-end="url(#arw-green)"/>
    <text x="${(bx + nx * lN + 6).toFixed(1)}" y="${(by + ny * lN).toFixed(1)}" font-size="10" font-weight="700" fill="${c.green}">N</text>
    ${Number(t?.Fms) > 0.05 ? `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${(bx - tx * lF).toFixed(1)}" y2="${(by - ty * lF).toFixed(1)}" stroke="${c.purple}" stroke-width="2.5" marker-end="url(#arw-purple)"/>
    <text x="${(bx - tx * lF - 6).toFixed(1)}" y="${(by - ty * lF - 5).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="${c.purple}">Fms</text>` : ''}
    ${comp}
    <text x="${(x0 - 38).toFixed(1)}" y="${y0 - 6}" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">α=${deg}°</text>
    <text x="180" y="180" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">${esc(t?.status || '')}</text>
  `, c, 'aria-label="Sơ đồ phân tích lực FBD 2D"');
}

function drawThermo2D(p, t, c) {
  const rawV = Number.isFinite(Number(t?.V)) ? Number(t.V) : (Number(p.volume) || 10);
  const T = Number.isFinite(Number(t?.T)) ? Number(t.T) : (Number(p.temperature) || 300);
  const Pval = Number(t?.P) || 0;
  let frac;
  if (p.process === 'carnot' && t?.carnotVertices?.V3 > 20) {
    const cv = t.carnotVertices;
    frac = Math.log(Math.max(cv.V1, rawV) / cv.V1) / Math.max(1e-6, Math.log(cv.V3 / cv.V1));
  } else {
    const vMinVis = Math.min(4, rawV);
    const vMaxVis = Math.max(20, rawV);
    frac = (rawV - vMinVis) / Math.max(1, vMaxVis - vMinVis);
  }
  frac = Math.max(0, Math.min(1, frac));
  const chamberH = 26 + frac * 76;
  const pistonY = 148 - chamberH;
  const tempNorm = Math.max(0, Math.min(1, (T - 120) / 580));
  const gasFill = `hsla(${Math.round(215 - tempNorm * 205)}, 88%, 56%, 0.34)`;
  const gasStroke = `hsl(${Math.round(215 - tempNorm * 205)}, 85%, 44%)`;
  const gaugeH = Math.max(8, Math.min(104, (Pval / 1500) * 104));

  const dots = [];
  for (let i = 0; i < 12; i++) {
    const dx = 134 + ((i * 29) % 86);
    const dy = pistonY + 12 + ((i * 19) % Math.max(10, chamberH - 18));
    dots.push(`<circle cx="${dx}" cy="${dy.toFixed(1)}" r="3.4" fill="${gasStroke}"/>`);
  }

  return svgFrame(`
    ${arrowMarkerDefs(c)}
    <rect x="64" y="38" width="16" height="114" rx="8" fill="${c.surface}" stroke="${c.ink}" stroke-width="2"/>
    <rect x="67" y="${(149 - gaugeH).toFixed(1)}" width="10" height="${gaugeH.toFixed(1)}" rx="5" fill="${c.wire}"/>
    <text x="72" y="28" text-anchor="middle" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">p=${t?.P ?? 0}</text>
    <text x="72" y="166" text-anchor="middle" font-size="9.5" fill="${c.muted}">kPa</text>
    <rect x="120" y="34" width="116" height="118" rx="4" fill="none" stroke="${c.ink}" stroke-width="2.6"/>
    <rect x="122" y="${pistonY.toFixed(1)}" width="112" height="${chamberH.toFixed(1)}" fill="${gasFill}"/>
    ${dots.join('')}
    <rect x="120" y="${(pistonY - 11).toFixed(1)}" width="116" height="11" rx="2" fill="#94a3b8" stroke="${c.ink}" stroke-width="2"/>
    <line x1="178" y1="${(pistonY - 11).toFixed(1)}" x2="178" y2="14" stroke="${c.ink}" stroke-width="4.5"/>
    <line x1="164" y1="14" x2="192" y2="14" stroke="${c.blue}" stroke-width="5" stroke-linecap="round"/>
    <rect x="116" y="152" width="124" height="10" rx="3" fill="${gasStroke}" stroke="${c.ink}" stroke-width="1.8"/>
    <text x="252" y="68" font-size="10.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">V = ${rawV.toFixed(1)} L</text>
    <text x="252" y="88" font-size="10.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${gasStroke}">T = ${T.toFixed(0)} K</text>
    <text x="252" y="108" font-size="10" font-family="IBM Plex Mono, monospace" fill="${c.muted}">U = ${t?.U ?? 0} kJ</text>
    <text x="252" y="128" font-size="10" font-family="IBM Plex Mono, monospace" fill="${c.muted}">v<tspan dy="2" font-size="7.5">rms</tspan><tspan dy="-2"> = ${t?.vRms ?? 0}</tspan></text>
    <text x="180" y="180" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">${esc(t?.carnotStage || t?.gasLabel || 'Khí lý tưởng')}</text>
  `, c, 'aria-label="Mặt cắt xi-lanh nhiệt học 2D"');
}

function drawMagnetism2D(p, t, c) {
  if (p.mode === 'lorentz') {
    const isProton = p.chargeQ >= 0;
    const col = isProton ? c.orange : c.teal;
    const dots = [];
    for (let x = 45; x <= 315; x += 45) {
      for (let y = 32; y <= 152; y += 40) {
        dots.push(`<circle cx="${x}" cy="${y}" r="5.5" fill="none" stroke="${c.blue}" stroke-width="1.2" opacity="0.5"/>
          <circle cx="${x}" cy="${y}" r="1.8" fill="${c.blue}" opacity="0.7"/>`);
      }
    }
    const vPerp = (Number(p.speedV) || 6) * Math.cos(((Number(p.pitchAngle) || 0) * Math.PI) / 180);
    const bVal = Math.max(0.4, Number(p.fieldB) || 1.2);
    const rPx = isProton
      ? Math.max(36, Math.min(56, 30 + (vPerp / bVal) * 2.2))
      : Math.max(22, Math.min(38, 20 + (vPerp / bVal) * 1.4));
    const py = 94 - rPx;
    const vxDir = isProton ? 1 : -1;
    return svgFrame(`
      ${arrowMarkerDefs(c)}
      ${dots.join('')}
      <circle cx="180" cy="94" r="${rPx.toFixed(1)}" fill="none" stroke="${c.wire}" stroke-width="2" stroke-dasharray="5 3"/>
      <line x1="180" y1="${py.toFixed(1)}" x2="${180 + vxDir * 44}" y2="${py.toFixed(1)}" stroke="${c.amber}" stroke-width="2.5" marker-end="url(#arw-amber)"/>
      <line x1="180" y1="${py.toFixed(1)}" x2="180" y2="${(py + 34).toFixed(1)}" stroke="${c.green}" stroke-width="2.5" marker-end="url(#arw-green)"/>
      <circle cx="180" cy="${py.toFixed(1)}" r="8" fill="${col}" stroke="${c.ink}" stroke-width="2"/>
      <text x="180" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">${isProton ? '+' : '−'}</text>
      <text x="${180 + vxDir * 48}" y="${(py + 4).toFixed(1)}" text-anchor="${isProton ? 'start' : 'end'}" font-size="10" font-weight="700" fill="${c.amber}">v</text>
      <text x="188" y="${(py + 36).toFixed(1)}" font-size="10" font-weight="700" fill="${c.green}">F<tspan dy="2" font-size="7.5">L</tspan></text>
      <text x="20" y="22" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.blue}">⊙ B = ${p.fieldB} T (+Y)</text>
      <text x="180" y="178" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Nhìn từ trên xuống · R = ${t?.radius ?? '—'} · F<tspan dy="2" font-size="7.5">L</tspan><tspan dy="-2"> = ${t?.forceOrFlux ?? '—'}</tspan></text>
    `, c, 'aria-label="Sơ đồ lực Lorentz 2D"');
  }

  if (p.mode === 'solenoid') {
    const pos = p.currentI >= 0;
    const coils = [90, 120, 150, 180, 210, 240, 270];
    return svgFrame(`
      ${arrowMarkerDefs(c)}
      <rect x="76" y="64" width="208" height="58" rx="6" fill="rgba(2,132,199,0.08)" stroke="${c.ink}" stroke-width="1.6"/>
      ${coils.map(x => `<ellipse cx="${x}" cy="93" rx="6" ry="29" fill="none" stroke="${c.orange}" stroke-width="3"/>
        <text x="${x}" y="58" text-anchor="middle" font-size="10" font-weight="700" fill="${c.blue}">${pos ? '⊙' : '⊗'}</text>
        <text x="${x}" y="135" text-anchor="middle" font-size="10" font-weight="700" fill="${c.blue}">${pos ? '⊗' : '⊙'}</text>`).join('')}
      <line x1="${pos ? 95 : 265}" y1="93" x2="${pos ? 265 : 95}" y2="93" stroke="${c.teal}" stroke-width="2.6" marker-end="url(#arw-teal)"/>
      <text x="64" y="97" text-anchor="end" font-size="13" font-weight="800" fill="${pos ? c.blue : c.red}">${pos ? 'S' : 'N'}</text>
      <text x="296" y="97" text-anchor="start" font-size="13" font-weight="800" fill="${pos ? c.red : c.blue}">${pos ? 'N' : 'S'}</text>
      <text x="180" y="24" text-anchor="middle" font-size="10.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.teal}">B = ${t?.B ?? '—'} · I = ${p.currentI} A · ${p.turnsN} vòng</text>
      <text x="180" y="176" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Mặt cắt Solenoid · Nắm tay phải (${pos ? 'Cực N bên phải' : 'Cực N bên trái'})</text>
    `, c, 'aria-label="Sơ đồ mặt cắt ống dây Solenoid 2D"');
  }

  return svgFrame(`
    ${arrowMarkerDefs(c)}
    <path d="M126 78 C 80 18, 280 18, 234 78" fill="none" stroke="${c.teal}" stroke-width="2"/>
    <path d="M126 112 C 80 172, 280 172, 234 112" fill="none" stroke="${c.teal}" stroke-width="2"/>
    <path d="M116 95 C 40 20, 320 20, 244 95" fill="none" stroke="${c.teal}" stroke-width="1.6" stroke-dasharray="5 3"/>
    <path d="M116 95 C 40 170, 320 170, 244 95" fill="none" stroke="${c.teal}" stroke-width="1.6" stroke-dasharray="5 3"/>
    <line x1="184" y1="35" x2="176" y2="35" stroke="${c.teal}" stroke-width="2" marker-end="url(#arw-teal)"/>
    <line x1="184" y1="155" x2="176" y2="155" stroke="${c.teal}" stroke-width="2" marker-end="url(#arw-teal)"/>
    <rect x="118" y="76" width="62" height="38" rx="4" fill="${c.blue}" stroke="${c.ink}" stroke-width="2"/>
    <rect x="180" y="76" width="62" height="38" rx="4" fill="${c.red}" stroke="${c.ink}" stroke-width="2"/>
    <text x="149" y="100" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">S</text>
    <text x="211" y="100" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">N</text>
    <text x="180" y="180" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Đường sức từ: Ra Bắc (N) → Vào Nam (S) · B = ${p.fieldB} T</text>
  `, c, 'aria-label="Sơ đồ đường sức từ nam châm thẳng 2D"');
}

function drawOptics2D(p, t, c) {
  const apexDeg = Number(p.apexAngle) || 60;
  const nEff = Number(t?.nEff || p.ior) || 1.52;
  const i1Deg = Number(p.incidence) || 42;
  const i1Rad = (i1Deg * Math.PI) / 180;
  const halfA = ((apexDeg / 2) * Math.PI) / 180;
  const h = 104;
  const halfBase = Math.min(92, h * Math.tan(halfA));
  const vx = 180, vy = 32;
  const lx = vx - halfBase, ly = vy + h;
  const rx = vx + halfBase, ry = vy + h;

  // Điểm tới I1 trên cạnh trái + pháp tuyến mặt trái
  const i1x = (vx + lx) / 2, i1y = (vy + ly) / 2;
  const e1x = lx - vx, e1y = ly - vy;
  const l1 = Math.hypot(e1x, e1y) || 1;
  let n1x = e1y / l1, n1y = -e1x / l1;
  if (n1x > 0) { n1x = -n1x; n1y = -n1y; }
  const n1InAng = Math.atan2(-n1y, -n1x);

  const incAng = n1InAng - i1Rad;
  const incX = Math.max(24, i1x - Math.cos(incAng) * 115);
  const incY = Math.max(20, Math.min(165, i1y - Math.sin(incAng) * 115));

  // Tia khúc xạ r1 bên trong lăng kính (kiểm tra cắt mặt bên phải hoặc mặt đáy)
  const r1Rad = Math.asin(Math.max(-1, Math.min(1, Math.sin(i1Rad) / nEff)));
  const refAng = n1InAng - r1Rad;
  const rdx = Math.cos(refAng), rdy = Math.sin(refAng);
  const sx = rx - vx, sy = ry - vy;
  const denom = rdx * sy - rdy * sx;
  let tHit = Math.abs(denom) > 1e-5 ? ((vx - i1x) * sy - (vy - i1y) * sx) / denom : 60;
  let hitBottom = false;
  let i2x = i1x + tHit * rdx;
  let i2y = i1y + tHit * rdy;
  if (i2y > ry || tHit <= 0) {
    hitBottom = true;
    const tBot = Math.abs(rdy) > 1e-5 ? (ry - i1y) / rdy : 60;
    i2x = Math.max(lx + 4, Math.min(rx - 2, i1x + tBot * rdx));
    i2y = ry;
  }

  // Pháp tuyến mặt chạm thứ 2
  let n2x = 0, n2y = 1;
  if (!hitBottom) {
    n2x = -sy / (Math.hypot(sx, sy) || 1);
    n2y = sx / (Math.hypot(sx, sy) || 1);
    if (n2x < 0) { n2x = -n2x; n2y = -n2y; }
  }
  const n2OutAng = Math.atan2(n2y, n2x);
  const r2Rad = hitBottom ? Math.acos(Math.max(-1, Math.min(1, Math.abs(rdx * n2x + rdy * n2y)))) : ((apexDeg * Math.PI) / 180 - r1Rad);
  const sinI2 = nEff * Math.sin(Math.abs(r2Rad));

  const clipRayToBox = (ox, oy, dx, dy, maxLen = 200) => {
    let tBest = maxLen;
    if (dx > 1e-5) tBest = Math.min(tBest, (328 - ox) / dx);
    if (dx < -1e-5) tBest = Math.min(tBest, (20 - ox) / dx);
    if (dy > 1e-5) tBest = Math.min(tBest, (166 - oy) / dy);
    if (dy < -1e-5) tBest = Math.min(tBest, (34 - oy) / dy);
    tBest = Math.max(12, tBest);
    return { x: ox + dx * tBest, y: oy + dy * tBest };
  };

  const incColor = p.whiteLight ? c.ink : c.wire;
  let outBeams = '';
  if (p.whiteLight && !hitBottom) {
    const cols = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'];
    outBeams = cols.map((col, idx) => {
      const nRay = nEff + (idx - 3) * 0.045;
      const r1R = Math.asin(Math.min(1, Math.sin(i1Rad) / nRay));
      const r2R = (apexDeg * Math.PI) / 180 - r1R;
      const s2 = nRay * Math.sin(r2R);
      if (Math.abs(s2) > 1) {
        const dot = rdx * n2x + rdy * n2y;
        const end = clipRayToBox(i2x, i2y, rdx - 2 * dot * n2x, rdy - 2 * dot * n2y, 60);
        return `<line x1="${i2x.toFixed(1)}" y1="${i2y.toFixed(1)}" x2="${end.x.toFixed(1)}" y2="${end.y.toFixed(1)}" stroke="${col}" stroke-width="1.6" stroke-dasharray="3 2"/>`;
      }
      const exitA = n2OutAng + Math.asin(s2);
      const end = clipRayToBox(i2x, i2y, Math.cos(exitA), Math.sin(exitA), 220);
      return `<line x1="${i2x.toFixed(1)}" y1="${i2y.toFixed(1)}" x2="${end.x.toFixed(1)}" y2="${end.y.toFixed(1)}" stroke="${col}" stroke-width="2.0"/>`;
    }).join('');
  } else if (t?.tir || Math.abs(sinI2) > 1) {
    const dot = rdx * n2x + rdy * n2y;
    const end = clipRayToBox(i2x, i2y, rdx - 2 * dot * n2x, rdy - 2 * dot * n2y, 64);
    outBeams = `<line x1="${i2x.toFixed(1)}" y1="${i2y.toFixed(1)}" x2="${end.x.toFixed(1)}" y2="${end.y.toFixed(1)}" stroke="${c.orange}" stroke-width="2.4" marker-end="url(#arw-orange)"/>`;
  } else if (hitBottom) {
    const cosIn = rdx * n2x + rdy * n2y;
    const sinIn = Math.sqrt(Math.max(0, 1 - cosIn * cosIn));
    const sinOut = Math.min(1, nEff * sinIn);
    const cosOut = Math.sqrt(Math.max(0, 1 - sinOut * sinOut));
    const odx = nEff * (rdx - cosIn * n2x) + cosOut * n2x;
    const ody = nEff * (rdy - cosIn * n2y) + cosOut * n2y;
    const olen = Math.hypot(odx, ody) || 1;
    const end = clipRayToBox(i2x, i2y, odx / olen, ody / olen, 46);
    outBeams = `<line x1="${i2x.toFixed(1)}" y1="${i2y.toFixed(1)}" x2="${end.x.toFixed(1)}" y2="${end.y.toFixed(1)}" stroke="${c.green}" stroke-width="2.5" marker-end="url(#arw-green)"/>`;
  } else {
    const exitA = n2OutAng + Math.asin(sinI2);
    const end = clipRayToBox(i2x, i2y, Math.cos(exitA), Math.sin(exitA), 160);
    outBeams = `<line x1="${i2x.toFixed(1)}" y1="${i2y.toFixed(1)}" x2="${end.x.toFixed(1)}" y2="${end.y.toFixed(1)}" stroke="${c.green}" stroke-width="2.5" marker-end="url(#arw-green)"/>`;
  }

  return svgFrame(`
    ${arrowMarkerDefs(c)}
    <polygon points="${vx},${vy} ${lx.toFixed(1)},${ly} ${rx.toFixed(1)},${ry}" fill="rgba(56,189,248,0.18)" stroke="${c.ink}" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="${incX.toFixed(1)}" y1="${incY.toFixed(1)}" x2="${i1x.toFixed(1)}" y2="${i1y.toFixed(1)}" stroke="${incColor}" stroke-width="2.5" marker-end="url(#arw-ink)"/>
    <line x1="${i1x.toFixed(1)}" y1="${i1y.toFixed(1)}" x2="${i2x.toFixed(1)}" y2="${i2y.toFixed(1)}" stroke="${c.wire}" stroke-width="2.2"/>
    ${outBeams}
    <line x1="${(i1x + n1x * 28).toFixed(1)}" y1="${(i1y + n1y * 28).toFixed(1)}" x2="${(i1x - n1x * 28).toFixed(1)}" y2="${(i1y - n1y * 28).toFixed(1)}" stroke="${c.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>
    <line x1="330" y1="42" x2="330" y2="162" stroke="${c.ink}" stroke-width="4"/>
    <text x="${vx}" y="22" text-anchor="middle" font-size="10.5" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">A=${apexDeg}° · n=${nEff.toFixed(2)}</text>
    <text x="42" y="102" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.ink}">i₁=${i1Deg}°</text>
    <text x="180" y="176" text-anchor="middle" font-size="10" font-weight="600" fill="${t?.tir ? c.red : c.muted}">${t?.tir ? 'Phản xạ toàn phần!' : `r₁=${t?.r1 ?? '—'}° · i₂=${t?.i2 ?? '—'} · D=${t?.deviation ?? '—'}`}</text>
  `, c, 'aria-label="Sơ đồ khúc xạ lăng kính 2D"');
}

function drawWaves2D(p, t, c) {
  if (p.mode === 'interference') {
    const halfPx = Math.max(24, Math.min(84, (Number(p.sourceDist) || 4.5) * 12));
    const s1x = 180 - halfPx, s2x = 180 + halfPx, sy = 96;
    const stepR = Math.max(12, Math.min(34, (Number(p.wavelength) || 4) * 6));
    const rings = [stepR, stepR * 2, stepR * 3, stepR * 4].map(r =>
      `<circle cx="${s1x.toFixed(1)}" cy="${sy}" r="${r.toFixed(1)}" fill="none" stroke="${c.wire}" stroke-width="1.15" opacity="0.5"/>
       <circle cx="${s2x.toFixed(1)}" cy="${sy}" r="${r.toFixed(1)}" fill="none" stroke="${c.teal}" stroke-width="1.15" opacity="0.5"/>`
    ).join('');
    // Đồng bộ trục +Z hướng xuống giống góc nhìn từ trên xuống của Three.js (không dùng || vì 0 là giá trị hợp lệ!)
    const pxVal = p.probeX !== undefined && Number.isFinite(Number(p.probeX)) ? Number(p.probeX) : 1.2;
    const pzVal = p.probeZ !== undefined && Number.isFinite(Number(p.probeZ)) ? Number(p.probeZ) : 2.5;
    const mx = Math.max(36, Math.min(324, 180 + pxVal * 14));
    const my = Math.max(26, Math.min(154, sy + pzVal * 11));
    return svgFrame(`
      ${rings}
      <line x1="${s1x.toFixed(1)}" y1="${sy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="${c.amber}" stroke-width="1.8" stroke-dasharray="4 3"/>
      <line x1="${s2x.toFixed(1)}" y1="${sy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="${c.purple}" stroke-width="1.8" stroke-dasharray="4 3"/>
      <circle cx="${s1x.toFixed(1)}" cy="${sy}" r="6" fill="${c.amber}" stroke="${c.ink}" stroke-width="1.6"/>
      <circle cx="${s2x.toFixed(1)}" cy="${sy}" r="6" fill="${p.phaseDiff === 180 ? c.red : c.amber}" stroke="${c.ink}" stroke-width="1.6"/>
      <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5.5" fill="#ec4899" stroke="${c.ink}" stroke-width="1.6"/>
      <text x="${s1x.toFixed(1)}" y="${sy + 18}" text-anchor="middle" font-size="10" font-weight="700" fill="${c.ink}">S₁</text>
      <text x="${s2x.toFixed(1)}" y="${sy + 18}" text-anchor="middle" font-size="10" font-weight="700" fill="${c.ink}">S₂</text>
      <text x="${(mx + 8).toFixed(1)}" y="${(my - 4).toFixed(1)}" font-size="10" font-weight="700" fill="${c.ink}">M</text>
      <text x="180" y="178" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">d=${p.sourceDist}m · Δd = ${t?.probeInfo?.deltaD ?? '—'} m · ${esc(t?.probeInfo?.nodeType || 'Giao thoa')}</text>
    `, c, 'aria-label="Sơ đồ giao thoa sóng 2D"');
  }

  if (p.mode === 'standing') {
    const n = Math.max(1, Math.min(5, Math.round(p.harmonic || 3)));
    const ptsUp = [], ptsDn = [], nodes = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = 42 + u * 276;
      const dy = 44 * Math.sin(n * Math.PI * u);
      ptsUp.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${(92 - dy).toFixed(1)}`);
      ptsDn.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${(92 + dy).toFixed(1)}`);
    }
    for (let k = 0; k <= n; k++) {
      const nx = 42 + (k / n) * 276;
      nodes.push(`<circle cx="${nx.toFixed(1)}" cy="92" r="4.5" fill="${c.red}" stroke="${c.ink}" stroke-width="1.3"/>`);
    }
    return svgFrame(`
      <line x1="42" y1="42" x2="42" y2="142" stroke="${c.ink}" stroke-width="4" stroke-linecap="round"/>
      <line x1="318" y1="42" x2="318" y2="142" stroke="${c.ink}" stroke-width="4" stroke-linecap="round"/>
      <path d="${ptsDn.join(' ')}" fill="none" stroke="${c.wire}" stroke-width="2" stroke-dasharray="4 3" opacity="0.7"/>
      <path d="${ptsUp.join(' ')}" fill="none" stroke="${c.wire}" stroke-width="2.6"/>
      ${nodes.join('')}
      <text x="180" y="176" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Sóng dừng: ${n} bụng · ${n + 1} nút · λ = ${t?.lambda ?? '—'} m</text>
    `, c, 'aria-label="Sơ đồ sóng dừng 2D"');
  }

  if (p.mode === 'longitudinal') {
    const bars = [];
    for (let i = 0; i < 24; i++) {
      const u = i / 23;
      const phase = u * Math.PI * 4;
      const x = 58 + u * 260 + Math.sin(phase) * 7;
      const comp = 0.5 - 0.5 * Math.cos(phase);
      const col = comp > 0.6 ? c.orange : c.wire;
      bars.push(`<line x1="${x.toFixed(1)}" y1="54" x2="${x.toFixed(1)}" y2="128" stroke="${col}" stroke-width="${(1.5 + comp * 1.8).toFixed(1)}" opacity="${(0.45 + comp * 0.5).toFixed(2)}"/>`);
    }
    return svgFrame(`
      <rect x="30" y="54" width="16" height="74" rx="3" fill="${c.orange}" stroke="${c.ink}" stroke-width="1.8"/>
      ${bars.join('')}
      <text x="115" y="42" text-anchor="middle" font-size="9.5" font-weight="700" fill="${c.orange}">NÉN</text>
      <text x="180" y="42" text-anchor="middle" font-size="9.5" font-weight="700" fill="${c.wire}">DÃN</text>
      <text x="245" y="42" text-anchor="middle" font-size="9.5" font-weight="700" fill="${c.orange}">NÉN</text>
      <text x="180" y="176" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Sóng dọc (Âm) · v = λ·f = ${t?.v ?? '—'} m/s</text>
    `, c, 'aria-label="Sơ đồ sóng dọc 2D"');
  }

  const lamVal = Math.max(1, Number(p.wavelength) || 4);
  const cycles = 12 / lamVal;
  const ampPx = Math.max(14, Math.min(46, (Number(p.amplitude) || 1.2) * 20));
  const lamPx = Math.max(24, Math.min(240, 296 / cycles));
  const pts = [];
  for (let i = 0; i <= 90; i++) {
    const u = i / 90;
    const x = 32 + u * 296;
    const y = 92 - ampPx * Math.sin(u * Math.PI * 2 * cycles);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const arrowStart = 32 + lamPx * 0.25;
  const arrowEnd = Math.min(328, arrowStart + lamPx);
  return svgFrame(`
    ${arrowMarkerDefs(c)}
    <line x1="28" y1="92" x2="334" y2="92" stroke="${c.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>
    <path d="${pts.join(' ')}" fill="none" stroke="${c.wire}" stroke-width="2.6"/>
    <line x1="${arrowStart.toFixed(1)}" y1="36" x2="${arrowEnd.toFixed(1)}" y2="36" stroke="${c.teal}" stroke-width="1.8" marker-start="url(#arw-teal)" marker-end="url(#arw-teal)"/>
    <text x="${((arrowStart + arrowEnd) / 2).toFixed(1)}" y="29" text-anchor="middle" font-size="10" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${c.teal}">λ = ${lamVal} m</text>
    <circle cx="${arrowStart.toFixed(1)}" cy="92" r="5" fill="${c.orange}" stroke="${c.ink}" stroke-width="1.5"/>
    <line x1="${arrowStart.toFixed(1)}" y1="86" x2="${arrowStart.toFixed(1)}" y2="${(92 - ampPx).toFixed(1)}" stroke="${c.orange}" stroke-width="2" marker-end="url(#arw-orange)"/>
    <text x="180" y="176" text-anchor="middle" font-size="10" font-weight="600" fill="${c.muted}">Sóng ngang · A = ${p.amplitude} · v = ${t?.v ?? '—'} m/s</text>
  `, c, 'aria-label="Sơ đồ sóng ngang 2D"');
}

export function renderSchematic2D(type, params = {}, telemetry = {}) {
  const c = getPalette();
  if (type === 'circuit') return drawCircuit2D(params, telemetry, c);
  if (type === 'projectile') return drawProjectile2D(params, telemetry, c);
  if (type === 'fbd') return drawFbd2D(params, telemetry, c);
  if (type === 'thermo') return drawThermo2D(params, telemetry, c);
  if (type === 'magnetism') return drawMagnetism2D(params, telemetry, c);
  if (type === 'optics') return drawOptics2D(params, telemetry, c);
  return drawWaves2D(params, telemetry, c);
}

const EXPLORE_STEPS = {
  projectile: [
    'Giữ nguyên vận tốc v₀, thử góc ném 30°, 45° và 60° để kiểm chứng tầm xa lớn nhất.',
    'Tăng hệ số cản không khí k > 0 để so sánh đường thực tế với đường chân không nét đứt.',
    'Đổi môi trường sang Mặt Trăng (g = 1.62) để xem tầm bay thay đổi gấp ~6 lần.'
  ],
  fbd: [
    'Tăng dần góc nghiêng α cho đến khi vật bắt đầu trượt (khi Pₓ vượt μₛ·N).',
    'So sánh lực ma sát nghỉ cực đại (μₛ·N) với ma sát trượt thực tế (μₖ·N).',
    'Bật/tắt 2 vector thành phần Pₓ và Pᵧ để quan sát quy tắc phân tích lực.'
  ],
  thermo: [
    'Ở quá trình Đẳng tích, tăng T từ 300 K lên 600 K xem áp suất p tăng gấp đôi.',
    'Chuyển sang Chu trình Carnot để theo dõi 4 kỳ giãn–nén nối tiếp nhau.',
    'Thử đổi giữa khí N₂ (i = 5) và He (i = 3) để thấy nội năng U thay đổi.'
  ],
  circuit: [
    'Bấm trực tiếp công tắc K ngay trên sơ đồ 2D để đóng/ngắt dòng điện.',
    'Tăng dần biến trở R để xem dòng I giảm và bóng đèn tối dần đi.',
    'Chuyển giữa Mắc nối tiếp và Mắc song song để so sánh tổng trở Rₜđ.'
  ],
  magnetism: [
    'Ở chế độ Solenoid, kéo dòng điện I sang giá trị âm để xem các kim la bàn quay 180°.',
    'Ở chế độ Lực Lorentz, đổi giữa Electron (−) và Proton (+) để so sánh chiều quay.',
    'Tăng góc nâng xoắn ốc > 0° để tạo quỹ đạo xoắn ốc 3D như cực quang.'
  ],
  optics: [
    'Bật chế độ Ánh sáng trắng để tách 7 màu cầu vồng trên màn hứng.',
    'Chọn vật liệu Kim cương (n = 2.42) để quan sát hiện tượng phản xạ toàn phần.',
    'Thay đổi góc tới i₁ để tìm vị trí góc lệch cực tiểu D_min.'
  ],
  waves: [
    'Chuyển qua lại giữa Sóng ngang và Sóng dọc để phân biệt phương dao động.',
    'Ở Sóng dừng, tăng số bụng n = 1..5 và đếm số nút sóng màu đỏ.',
    'Ở Giao thoa, click trực tiếp lên mặt nước 3D để di chuyển đầu dò M đo Δd.'
  ]
};

export function renderOverviewTab(type, exampleObj, realworldApp) {
  const title = exampleObj?.title || 'Thí nghiệm Vật lý 3D';
  const desc = exampleObj?.description || 'Điều chỉnh thông số và quan sát trực tiếp hiện tượng vật lý trong không gian 3D & 2D.';
  const tips = EXPLORE_STEPS[type] || EXPLORE_STEPS.projectile;
  const tags = (realworldApp?.tags || []).map(tag => `<span class="e101-tag">${esc(tag)}</span>`).join('');

  return `
    <div class="e101-section">
      <h4 class="e101-heading">${esc(title)}</h4>
      <p class="e101-lead">${esc(desc)}</p>
    </div>
    ${realworldApp ? `
      <div class="e101-callout">
        <div class="e101-callout-label">🌍 Ứng dụng thực tế</div>
        <div class="e101-callout-title">${esc(realworldApp.title)}</div>
        <p class="e101-callout-text">${esc(realworldApp.detail)}</p>
        ${tags ? `<div class="e101-tags">${tags}</div>` : ''}
      </div>
    ` : ''}
    <div class="e101-section">
      <div class="e101-subhead">Gợi ý khám phá từng bước</div>
      <ol class="e101-steps">
        ${tips.map(item => `<li>${esc(item)}</li>`).join('')}
      </ol>
    </div>
  `;
}

export function renderMetricsTable(type, params = {}, t = {}) {
  let rows = [];
  if (type === 'projectile') {
    rows = [
      ['Tầm bay xa (R)', `${t.range ?? '—'} m`, true],
      ['Độ cao cực đại (H<sub>max</sub>)', `${t.maxHeight ?? '—'} m`],
      ['Thời gian bay (T)', `${t.flightTime ?? '—'} s`],
      ['Vận tốc tức thời v(t)', `${t.v ?? '—'} m/s`],
      ['Tọa độ (X, Y)', `${t.x ?? 0}, ${t.y ?? 0} m`],
      ['Trọng trường g', `${t.g ?? params.g} m/s²`]
    ];
  } else if (type === 'fbd') {
    rows = [
      ['Gia tốc trượt (a)', `${t.a ?? '—'} m/s²`, true],
      ['Trọng lực P', `${t.P ?? '—'} N`],
      ['Phản lực pháp tuyến N', `${t.N ?? '—'} N`],
      ['Thành phần kéo P<sub>x</sub>', `${t.Px ?? '—'} N`],
      ['Ma sát nghỉ max μ<sub>s</sub>·N', `${t.FmsMax ?? '—'} N`],
      ['Ma sát thực F<sub>ms</sub>', `${t.Fms ?? '—'} N`]
    ];
  } else if (type === 'thermo') {
    rows = [
      ['Áp suất khí (p)', `${t.P ?? '—'} kPa`, true],
      ['Nhiệt độ tuyệt đối (T)', `${t.T ?? '—'} K`],
      ['Thể tích xi-lanh (V)', `${t.V ?? '—'} L`],
      ['Vận tốc v<sub>rms</sub>', `${t.vRms ?? '—'} m/s`],
      [`Nội năng U (i=${t.dof ?? 5})`, `${t.U ?? '—'} kJ`],
      ['Hiệu suất Carnot', `${t.efficiency ?? '—'}`]
    ];
  } else if (type === 'circuit') {
    if (params.mode === 'conductor') {
      rows = [
        ['Vật liệu thử nghiệm', `${t.materialLabel ?? '—'}`, true],
        ['Điện trở mẫu vật', `${t.materialR ?? '—'}`],
        ['Cường độ dòng (mA)', `${t.ImA ?? 0} mA`],
        ['Công suất bóng đèn', `${t.Pbulb ?? 0} W`],
        ['Độ sáng bóng đèn', `${t.brightness ?? 0}%`]
      ];
    } else if (params.mode === 'dual-bulb') {
      rows = [
        ['Dòng tổng (I)', `${t.I ?? 0} A`, true],
        ['Đèn 1 (I₁ / Độ sáng)', `${t.Ibulb ?? 0} A · ${t.brightness ?? 0}%`],
        ['Đèn 2 (I₂ / Độ sáng)', `${t.Ibulb2 ?? 0} A · ${t.brightness2 ?? 0}%`],
        ['Tổng trở R<sub>tđ</sub>', `${t.Rtotal ?? '—'} Ω`],
        ['Trạng thái Đèn 1', t.bulb1Removed ? 'Đã tháo / Hỏng' : 'Lắp kín']
      ];
    } else if (params.mode === 'cells') {
      rows = [
        ['Thời lượng pin ước tính', `~${t.hours ?? '—'} giờ`, true],
        ['Hiệu điện thế (U)', `${t.voltageEff ?? '1.5'} V`],
        ['Dòng qua đèn (I)', `${t.ImA ?? 0} mA`],
        ['Mỗi pin phải cấp', `${t.cellMa ?? 0} mA`],
        ['Độ sáng bóng đèn', `${t.brightness ?? 0}%`]
      ];
    } else if (params.mode === 'ac-dc') {
      rows = [
        ['Điện áp tức thời u(t)', `${Number(t.uInst) >= 0 ? '+' : ''}${t.uInst ?? '0.00'} V`, true],
        ['Loại nguồn điện', t.sourceType === 'dc' ? 'DC (Một chiều)' : 'AC (Xoay chiều)'],
        ['Tần số AC', t.sourceType === 'dc' ? '0 Hz' : `${params.acFreq} Hz`],
        ['LED đang sáng', `${t.activeLed ?? '—'}`]
      ];
    } else {
      rows = [
        ['Dòng tổng / qua đèn (I)', `${t.I ?? 0} / ${t.Ibulb ?? 0} A`, true],
        ['Tổng trở R<sub>tđ</sub>', `${t.Rtotal ?? '—'} Ω`],
        ['Công suất đèn P<sub>đèn</sub>', `${t.Pbulb ?? '—'} W`],
        ['Hiệu điện thế ngoài U<sub>ng</sub>', `${t.Uout ?? '—'} V`],
        ['Áp trên đèn U<sub>đèn</sub>', `${t.Ubulb ?? '—'} V`],
        ['Độ sáng bóng đèn', `${t.brightness ?? 0}%`]
      ];
    }
  } else if (type === 'magnetism') {
    rows = [
      ['Cảm ứng từ B', `${t.B ?? '—'}`, true],
      ['Từ thông / Lực Lorentz', `${t.forceOrFlux ?? '—'}`],
      ['Bán kính / Cấu hình', `${t.radius ?? '—'}`],
      ['Chiều tương tác', `${t.direction ?? '—'}`]
    ];
  } else if (type === 'optics') {
    rows = [
      ['Góc lệch D', `${t.deviation ?? '—'}`, true],
      ['Góc tới i₁ / Khúc xạ r₁', `${t.i1 ?? '—'}° / ${t.r1 ?? '—'}°`],
      ['Góc tới mặt 2 (r₂)', `${t.r2 ?? '—'}°`],
      ['Góc ló i₂', `${t.i2 ?? '—'}`],
      ['Góc giới hạn i<sub>gh</sub>', `${t.criticalAngle ?? '—'}°`],
      ['Góc lệch cực tiểu D<sub>min</sub>', `${t.minDeviation ?? '—'}°`]
    ];
  } else {
    rows = [
      ['Tốc độ truyền sóng v', `${t.v ?? '—'} m/s`, true],
      ['Bước sóng λ', `${t.lambda ?? '—'} m`],
      ['Chu kỳ T', `${t.T ?? '—'} s`],
      ['Tần số góc ω', `${t.omega ?? '—'} rad/s`],
      ['Đặc trưng chế độ', `${t.detail ?? '—'}`]
    ];
  }

  return `<table class="e101-table e101-metrics-table">
    <tbody>
      ${rows.map(([label, val, hi]) => `
        <tr class="${hi ? 'is-active' : ''}">
          <td>${label}</td>
          <td class="mono e101-num">${esc(val)}</td>
        </tr>`).join('')}
    </tbody>
  </table>`;
}

export function renderMathTab(type, p = {}, t = {}) {
  let calcLine = '';
  let caption = '';
  let headers = [];
  let rows = [];

  if (type === 'circuit') {
    if (p.mode === 'conductor') {
      caption = 'So sánh 5 vật liệu với nguồn 3 V và bóng đèn 10 Ω:';
      calcLine = t.isInsulator ? `${t.materialLabel}: R ≈ ∞ Ω → I = 0 mA (Cách điện)` : `3 V ÷ (10 + R_mẫu) = ${t.ImA ?? 0} mA`;
      headers = ['Vật liệu', 'R mẫu', 'I qua đèn', 'Loại'];
      rows = [
        ['Đồng', '0.2 Ω', '294 mA', 'Dẫn tốt', p.material === 'copper'],
        ['Kẹp thép', '1.5 Ω', '261 mA', 'Dẫn tốt', p.material === 'steel'],
        ['Ruột chì', '18 Ω', '107 mA', 'Dẫn yếu', p.material === 'graphite'],
        ['Gỗ khô', '∞ Ω', '0 mA', 'Cách điện', p.material === 'wood'],
        ['Tẩy cao su', '∞ Ω', '0 mA', 'Cách điện', p.material === 'rubber']
      ];
    } else if (p.mode === 'cells') {
      caption = 'Với pin AA 2000 mAh và bóng đèn 10 Ω (t = 2000 mAh ÷ I_pin):';
      calcLine = `2000 mAh ÷ ${t.cellMa ?? 75} mA ≈ ${t.hours ?? 26.7} giờ`;
      headers = ['Cách ghép', 'U', 'I đèn', 'Mỗi pin', 'Thời lượng'];
      rows = [
        ['1 Pin AA', '1.5 V', '150 mA', '150 mA', '13.3 h', p.cellConfig === 'single'],
        ['2 Nối tiếp', '3.0 V', '300 mA', '300 mA', '6.7 h', p.cellConfig === 'series'],
        ['2 Song song', '1.5 V', '150 mA', '75 mA', '26.7 h', p.cellConfig === 'parallel']
      ];
    } else if (p.mode === 'dual-bulb') {
      caption = 'So sánh 2 bóng đèn giống nhau (6 Ω/bóng) khi tháo/cháy Đèn 1:';
      calcLine = `R_tđ = ${t.Rtotal ?? '—'} Ω → I tổng = ${t.I ?? 0} A`;
      headers = ['Cách mắc', 'R_tđ', 'Tháo Đèn 1'];
      rows = [
        ['Nối tiếp', '12 Ω', 'Cả 2 tắt', p.topology !== 'parallel'],
        ['Song song', '3 Ω', 'Đèn 2 vẫn sáng', p.topology === 'parallel']
      ];
    } else if (p.mode === 'ac-dc') {
      caption = 'Phân biệt dòng Một chiều (DC) và Xoay chiều (AC):';
      calcLine = p.sourceType === 'dc' ? 'DC: u(t) = +3.0 V (không đổi chiều)' : `AC: u(t) = 3·sin(2π·${p.acFreq}·t) = ${t.uInst ?? 0} V`;
      headers = ['Nguồn', 'Chiều dòng', '2 LED Đỏ/Xanh'];
      rows = [
        ['DC · Pin', '1 chiều cố định', 'Chỉ LED Đỏ sáng', p.sourceType === 'dc'],
        ['AC · Máy phát', 'Đổi chiều liên tục', 'Nhấp nháy luân phiên', p.sourceType !== 'dc']
      ];
    } else {
      const E = Number(p.voltage) || 0;
      const R = Number(p.resistance) || 1;
      const Rb = Number(p.bulbResistance) || 1;
      const r = Number(p.internalR) || 0;
      const Rser = R + Rb + r;
      const Iser = p.switchClosed ? E / Rser : 0;
      const Pser = Iser * Iser * Rb;
      const RparExt = (R * Rb) / (R + Rb);
      const Rpar = RparExt + r;
      const Ipar = p.switchClosed ? E / Rpar : 0;
      const Upar = Ipar * RparExt;
      const Ppar = (Upar * Upar) / Rb;
      caption = `So sánh hai cách mắc với cùng E = ${E} V, R = ${R} Ω, R<sub>đèn</sub> = ${Rb} Ω:`;
      calcLine = `${E} V ÷ ${t.Rtotal ?? Rser.toFixed(1)} Ω ≈ ${t.I ?? '0.00'} A`;
      headers = ['Kiểu mắc', 'R<sub>tđ</sub>', 'I tổng', 'P<sub>đèn</sub>'];
      rows = [
        ['Nối tiếp', `${Rser.toFixed(1)} Ω`, `${Iser.toFixed(2)} A`, `${Pser.toFixed(2)} W`, p.topology !== 'parallel'],
        ['Song song', `${Rpar.toFixed(1)} Ω`, `${Ipar.toFixed(2)} A`, `${Ppar.toFixed(2)} W`, p.topology === 'parallel']
      ];
    }
  } else if (type === 'projectile') {
    const v0 = Number(p.v0) || 20;
    const rad = ((Number(p.angle) || 45) * Math.PI) / 180;
    const h0 = Math.max(0, Number(p.h0) || 0);
    const calcEnv = (g) => {
      const T = (v0 * Math.sin(rad) + Math.sqrt((v0 * Math.sin(rad)) ** 2 + 2 * g * h0)) / g;
      const R = v0 * Math.cos(rad) * T;
      const H = h0 + (v0 * Math.sin(rad)) ** 2 / (2 * g);
      return { R: `${R.toFixed(1)} m`, H: `${H.toFixed(1)} m`, T: `${T.toFixed(2)} s` };
    };
    const e1 = calcEnv(9.81), e2 = calcEnv(1.62), e3 = calcEnv(3.71);
    caption = `So sánh không cản không khí với v₀ = ${v0} m/s, θ = ${p.angle}°:`;
    calcLine = `R = ${t.range ?? '—'} m · Hmax = ${t.maxHeight ?? '—'} m (g = ${p.g} m/s²)`;
    headers = ['Môi trường', 'R', 'H<sub>max</sub>', 'T'];
    rows = [
      ['Trái Đất', e1.R, e1.H, e1.T, Math.abs(p.g - 9.81) < 0.1],
      ['Mặt Trăng', e2.R, e2.H, e2.T, Math.abs(p.g - 1.62) < 0.1],
      ['Sao Hỏa', e3.R, e3.H, e3.T, Math.abs(p.g - 3.71) < 0.1]
    ];
  } else if (type === 'fbd') {
    const sliding = Number(t.a) > 0;
    caption = `Điều kiện trượt trên mặt phẳng nghiêng góc α = ${p.angle}°:`;
    calcLine = `Pₓ = ${t.Px ?? '—'} N vs μₛ·N = ${t.FmsMax ?? '—'} N → a = ${t.a ?? 0} m/s²`;
    headers = ['Trạng thái', 'Điều kiện', 'Ma sát'];
    rows = [
      ['Cân bằng tĩnh', 'Pₓ ≤ μₛ·N', 'Fms = Pₓ', !sliding],
      ['Đang trượt', 'Pₓ > μₛ·N', 'Fms = μₖ·N', sliding]
    ];
  } else if (type === 'thermo') {
    caption = 'Bảng nhận diện 5 quá trình nhiệt động lực học:';
    calcLine = `p = (${p.moles}×8.314×${t.T ?? p.temperature}) ÷ ${t.V ?? p.volume} = ${t.P ?? '—'} kPa`;
    headers = ['Quá trình', 'Giữ nguyên', 'Hệ thức'];
    rows = [
      ['Đẳng tích', 'V = const', 'p/T = const', p.process === 'isochoric'],
      ['Đẳng áp', 'p = const', 'V/T = const', p.process === 'isobaric'],
      ['Đẳng nhiệt', 'T = const', 'p·V = const', p.process === 'isothermal'],
      ['Đoạn nhiệt', 'Q = 0', 'T·V^(γ−1) = const', p.process === 'adiabatic'],
      ['Carnot', '4 kỳ', 'H = 1 − T₂/T₁', p.process === 'carnot']
    ];
  } else if (type === 'optics') {
    const crit = (n) => `${((Math.asin(1 / n) * 180) / Math.PI).toFixed(1)}°`;
    const nEff = Number(t?.nEff || p.ior) || 1.52;
    caption = 'Chiết suất n và góc giới hạn phản xạ toàn phần i<sub>gh</sub> = arcsin(1/n):';
    calcLine = `sin(r₁) = sin(${p.incidence}°) ÷ ${nEff.toFixed(3)} → r₁ = ${t.r1 ?? '—'}°`;
    headers = ['Vật liệu', 'n', 'i<sub>gh</sub>'];
    rows = [
      ['Nước', '1.33', crit(1.33), Math.abs(p.ior - 1.33) < 0.05],
      ['Thủy tinh Crown', '1.52', crit(1.52), Math.abs(p.ior - 1.52) < 0.05],
      ['Thủy tinh chì', '1.66', crit(1.66), Math.abs(p.ior - 1.66) < 0.05],
      ['Kim cương', '2.42', crit(2.42), Math.abs(p.ior - 2.42) < 0.05]
    ];
  } else if (type === 'magnetism') {
    caption = '3 mô hình từ học & công thức đặc trưng:';
    calcLine = `B = ${t.B ?? '—'} · ${t.forceOrFlux ?? '—'}`;
    headers = ['Mô hình', 'Công thức', 'Đặc điểm'];
    rows = [
      ['Nam châm', 'Lưỡng cực N–S', 'Đường sức khép kín', p.mode === 'bar'],
      ['Solenoid', 'μ₀·(N/L)·I', 'Từ trường đều trong lòng', p.mode === 'solenoid'],
      ['Lorentz', 'q(v × B)', 'Quỹ đạo tròn / xoắn ốc', p.mode === 'lorentz']
    ];
  } else {
    caption = 'So sánh 4 chế độ sóng cơ học:';
    calcLine = p.mode === 'standing'
      ? `λ = 2L/n = ${t.lambda ?? '—'} m · fₙ = n·f₁ = ${t.fn ?? p.frequency} Hz ⇒ v = λ·fₙ = ${t.v ?? '—'} m/s`
      : `v = ${t.lambda ?? p.wavelength} m × ${p.frequency} Hz = ${t.v ?? '—'} m/s`;
    headers = ['Chế độ', 'Đặc điểm', 'Công thức'];
    rows = [
      ['Sóng ngang', 'Dao động ⊥', 'v = λ·f', p.mode === 'transverse'],
      ['Sóng dọc', 'Nén / Dãn', 'v = λ·f', p.mode === 'longitudinal'],
      ['Sóng dừng', 'Nút & Bụng', 'L = n·(λ/2)', p.mode === 'standing'],
      ['Giao thoa', '2 nguồn kết hợp', 'd₂ − d₁ = k·λ', p.mode === 'interference']
    ];
  }

  return `
    <div class="e101-section">
      <div class="e101-subhead">Thế số trực tiếp</div>
      <div class="e101-calc-box mono">${esc(calcLine)}</div>
    </div>
    <div class="e101-section">
      <p class="e101-lead" style="margin-bottom:8px;">${caption}</p>
      <table class="e101-table">
        <thead>
          <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${rows.map((r) => {
            const active = r[r.length - 1] === true;
            const cells = r.slice(0, -1);
            return `<tr class="${active ? 'is-active' : ''}">${cells.map((v, i) => `<td class="${i > 0 ? 'mono e101-num' : ''}">${esc(v).replace(/\^\(([^)]+)\)/g, '<sup>$1</sup>')}</td>`).join('')}</tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}
