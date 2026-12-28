<script lang="ts">
  interface Props {
    step: number; // 0..3
    stepProgress: number;
    elapsed: number;
  }

  let { step, stepProgress, elapsed }: Props = $props();

  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeInOut = (t: number) => {
    const u = clamp(t, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  // Aligned 2-Module Horizontal Architecture (mirrors OriginalHeroWidget 2-column rhythm 1:1!)
  // Left Card: Volume Capacity Vault (x=42..516) | Right Card: Dynamic IOPS Channel (x=572..1046)
  const capacityGiB = $derived.by(() => {
    if (step === 0) return 100;
    if (step === 1) {
      const s1 = easeOut(clamp(stepProgress / 0.18, 0, 1));
      const s2 = easeOut(clamp((stepProgress - 0.2) / 0.18, 0, 1));
      return 100 + s1 * 20 + s2 * 24;
    }
    return 144;
  });

  const usedGiB = $derived.by(() => {
    if (step === 0) return lerp(88, 99, easeOut(clamp(stepProgress / 0.3, 0, 1)));
    if (step === 1) return lerp(99, 108, easeInOut(clamp(stepProgress / 0.38, 0, 1)));
    if (step === 2) return lerp(108, 118, easeInOut(clamp(stepProgress / 0.34, 0, 1)));
    return 118;
  });

  const iopsOpenness = $derived.by(() => {
    if (step < 2) return 0;
    if (step === 2) return easeInOut(clamp(stepProgress / 0.26, 0, 1));
    return 1 - easeInOut(clamp(stepProgress / 0.28, 0, 1));
  });

  const liveIops = $derived(Math.round(lerp(3000, 6000, iopsOpenness)));
  const isFull = $derived(step === 0);
  const isSurge = $derived(step === 2 && iopsOpenness > 0.25);

  // Left NVMe Vault metrics (inner height 174px, max scale 160 GiB)
  const VAULT_W = 426;
  const VAULT_H = 176;
  const MAX_GIB = 160;
  const capPx = $derived((capacityGiB / MAX_GIB) * VAULT_H);
  const usedPx = $derived((usedGiB / MAX_GIB) * VAULT_H);
  const capTopY = $derived(VAULT_H - capPx);
  const usedTopY = $derived(VAULT_H - usedPx);
  const headroomH = $derived(Math.max(0, usedTopY - capTopY));

  // Right IOPS Dynamic Aperture Channel (inner height 176px, horizontal laminar flow!)
  // Gate opening height scales vertically from 62px (3,000 IOPS) to 140px (6,000 IOPS)
  const CH_W = 426;
  const CH_H = 176;
  const openH = $derived(lerp(62, 138, iopsOpenness));
  const shutterH = $derived((CH_H - openH) / 2);
  const laneCount = $derived(step === 2 ? 7 : 4);

  let hoveredPane = $state<'cap' | 'iops' | null>(null);
</script>

<svg viewBox="0 0 1088 316" class="arch-svg" role="img" aria-label="Cast AI Storage Autoscaler interactive explainer">
  <defs>
    <pattern id="st-dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="11" cy="11" r="0.75" fill="#9fb2c8" opacity="0.28" />
    </pattern>
    <filter id="st-shadow" x="-6%" y="-8%" width="112%" height="122%">
      <feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#071a31" flood-opacity="0.055" />
    </filter>
    <linearGradient id="st-headroom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#197a58" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#197a58" stop-opacity="0.02" />
    </linearGradient>
    <linearGradient id="st-channel-wash" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color={isFull ? '#c2415c' : isSurge ? '#197a58' : '#0669fd'} stop-opacity="0.04" />
      <stop offset="50%" stop-color={isFull ? '#c2415c' : isSurge ? '#197a58' : '#0669fd'} stop-opacity="0.11" />
      <stop offset="100%" stop-color={isFull ? '#c2415c' : isSurge ? '#197a58' : '#0669fd'} stop-opacity="0.04" />
    </linearGradient>
  </defs>

  <rect x="0" y="0" width="1088" height="316" fill="#f7f9fc" />
  <rect x="0" y="0" width="1088" height="316" fill="url(#st-dots)" />

  <!-- Subtle Horizontal Sync Link between Volume & IOPS modules -->
  <line x1="516" y1="158" x2="572" y2="158" stroke="#cbd8e6" stroke-width="1.3" stroke-dasharray="4 4" />
  <circle cx="544" cy="158" r="3" fill={isFull ? '#c2415c' : '#0669fd'} />

  <!-- LEFT MODULE: Volume Capacity (Telescoping NVMe Vault) -->
  <g
    transform="translate(42, 26)"
    filter="url(#st-shadow)"
    class="st-card"
    role="presentation"
    onmouseenter={() => (hoveredPane = 'cap')}
    onmouseleave={() => (hoveredPane = null)}
  >
    <rect
      x="0"
      y="0"
      width="474"
      height="264"
      rx="16"
      fill="#ffffff"
      stroke={hoveredPane === 'cap' ? '#0669fd' : '#dde5ef'}
      stroke-width={hoveredPane === 'cap' ? 1.4 : 1.1}
    />

    <!-- Top Native Header -->
    <text x="22" y="31" class="st-card-title">Volume capacity</text>
    <text x="434" y="30.5" text-anchor="end" class="st-metric-pill tabular-nums" fill={isFull ? '#c2415c' : '#071a31'}>
      {Math.round(usedGiB)} / {Math.round(capacityGiB)} GiB
    </text>
    <circle cx="450" cy="26.5" r="3.4" fill={isFull ? '#c2415c' : capacityGiB > 105 ? '#197a58' : '#83b49d'} />

    <!-- Recessed NVMe Vault Chamber -->
    <g transform="translate(24, 52)">
      <rect x="0" y="0" width={VAULT_W} height={VAULT_H} rx="10" fill="#f4f7fb" stroke="#e4ecf5" />

      <!-- Calibrated GiB Elevation Ticks (40, 80, 100, 120, 144) -->
      {#each [40, 80, 100, 120, 144] as gib}
        {@const ty = VAULT_H - (gib / MAX_GIB) * VAULT_H}
        <line x1="36" y1={ty} x2={VAULT_W - 10} y2={ty} stroke="#dfe7f2" stroke-dasharray="3 5" stroke-width="0.9" />
        <text x="30" y={ty + 3} text-anchor="end" class="st-axis-tick tabular-nums">{gib}</text>
      {/each}

      <!-- Automated Sage Headroom Band -->
      {#if headroomH > 2}
        <rect x="38" y={capTopY} width={VAULT_W - 48} height={headroomH} fill="url(#st-headroom)" />
      {/if}

      <!-- Stacked Horizontal NVMe Data Strata -->
      {#each Array.from({ length: 12 }) as _, li}
        {@const layerBottom = VAULT_H - 5 - li * 13.5}
        {@const layerTop = layerBottom - 9.5}
        {@const visible = layerTop >= usedTopY - 4}
        {@const isTop = visible && layerTop - usedTopY < 14}
        {#if visible}
          <rect
            x="42"
            y={layerTop}
            width={VAULT_W - 56}
            height="9.5"
            rx="3"
            fill={isFull && isTop ? '#c2415c' : isTop ? '#0669fd' : '#3887fd'}
            opacity={isTop ? 0.88 : 0.24 + (li / 12) * 0.34}
          />
        {/if}
      {/each}

      <!-- Telescoping Capacity Ceiling Bulkhead -->
      <g transform="translate(0, {capTopY})">
        <line
          x1="38"
          y1="0"
          x2={VAULT_W - 10}
          y2="0"
          stroke={isFull ? '#c2415c' : '#197a58'}
          stroke-width="2.2"
          stroke-linecap="round"
        />
        <rect
          x={VAULT_W - 104}
          y="-11"
          width="90"
          height="20"
          rx="10"
          fill="#ffffff"
          stroke={isFull ? 'rgba(194, 65, 92, 0.45)' : 'rgba(25, 122, 88, 0.42)'}
          stroke-width="1"
        />
        <text x={VAULT_W - 59} y="2.5" text-anchor="middle" class="st-cap-badge tabular-nums" fill={isFull ? '#c2415c' : '#197a58'}>
          {Math.round(capacityGiB)} GiB cap
        </text>
      </g>
    </g>

    <!-- Bottom Caption Strip -->
    <text x="24" y="248" class="st-foot-note">
      {isFull ? 'Fixed 100 GiB limit reached · writes stalled' : 'Volume grows proactively ahead of data'}
    </text>
  </g>

  <!-- RIGHT MODULE: Provisioned IOPS (Calibrated Dynamic Throughput Gate) -->
  <g
    transform="translate(572, 26)"
    filter="url(#st-shadow)"
    class="st-card"
    role="presentation"
    onmouseenter={() => (hoveredPane = 'iops')}
    onmouseleave={() => (hoveredPane = null)}
  >
    <rect
      x="0"
      y="0"
      width="474"
      height="264"
      rx="16"
      fill="#ffffff"
      stroke={hoveredPane === 'iops' ? '#0669fd' : '#dde5ef'}
      stroke-width={hoveredPane === 'iops' ? 1.4 : 1.1}
    />

    <!-- Top Native Header -->
    <text x="22" y="31" class="st-card-title">Provisioned IOPS</text>
    <text x="434" y="30.5" text-anchor="end" class="st-metric-pill tabular-nums" fill={isFull ? '#c2415c' : isSurge ? '#197a58' : '#071a31'}>
      {liveIops.toLocaleString()} IOPS
    </text>
    <circle cx="450" cy="26.5" r="3.4" fill={isFull ? '#c2415c' : isSurge ? '#197a58' : '#0669fd'} />

    <!-- Recessed Throughput Flow Conduit -->
    <g transform="translate(24, 52)">
      <rect x="0" y="0" width={CH_W} height={CH_H} rx="10" fill="#f4f7fb" stroke="#e4ecf5" />

      <!-- Active Throughput Throat Wash -->
      <rect x="1" y={shutterH} width={CH_W - 2} height={openH} fill="url(#st-channel-wash)" />

      <!-- Laminar Horizontal Write Lanes Streaming Left -> Right -->
      {#each Array.from({ length: laneCount }) as _, li}
        {@const frac = (li + 0.5) / laneCount}
        {@const ly = shutterH + 10 + frac * (openH - 20)}
        <line x1="12" y1={ly} x2={CH_W - 12} y2={ly} stroke="#dce6f4" stroke-width="0.9" />
        {#each [0, 1, 2] as pi}
          {@const speed = step === 2 ? 0.52 : step === 0 ? 0.14 : 0.34}
          {@const u = (elapsed * speed + li * 0.19 + pi * 0.33) % 1}
          {@const px = step === 0 ? 12 + Math.min(u, 0.34) * (CH_W - 80) : 12 + u * (CH_W - 44)}
          {@const fade = Math.min(1, u * 7, (1 - u) * 7)}
          <rect
            x={px}
            y={ly - 3.2}
            width={step === 2 ? 26 : 18}
            height="6.4"
            rx="3.2"
            fill={isFull ? '#c2415c' : isSurge ? '#197a58' : '#0669fd'}
            opacity={fade * (isFull ? 0.72 : 0.8)}
          />
        {/each}
      {/each}

      <!-- Top & Bottom Calibrated Aperture Shutters (Clean architectural rails, zero bulky grey jaws!) -->
      <rect x="1" y="1" width={CH_W - 2} height={Math.max(4, shutterH - 1)} rx="8" fill="#edf2f8" opacity="0.88" />
      <line x1="10" y1={shutterH} x2={CH_W - 10} y2={shutterH} stroke={isFull ? '#c2415c' : isSurge ? '#197a58' : '#0669fd'} stroke-width="1.6" />

      <rect x="1" y={CH_H - shutterH} width={CH_W - 2} height={Math.max(4, shutterH - 1)} rx="8" fill="#edf2f8" opacity="0.88" />
      <line x1="10" y1={CH_H - shutterH} x2={CH_W - 10} y2={CH_H - shutterH} stroke={isFull ? '#c2415c' : isSurge ? '#197a58' : '#0669fd'} stroke-width="1.6" />

      <!-- Center Throughput Readout Pill -->
      <rect x={CH_W - 114} y={shutterH - 10} width="98" height="20" rx="10" fill="#ffffff" stroke={isFull ? 'rgba(194,65,92,0.4)' : isSurge ? 'rgba(25,122,88,0.4)' : 'rgba(6,105,253,0.35)'} stroke-width="1" />
      <text x={CH_W - 65} y={shutterH + 3.5} text-anchor="middle" class="st-cap-badge tabular-nums" fill={isFull ? '#c2415c' : isSurge ? '#197a58' : '#0669fd'}>
        {liveIops.toLocaleString()} max
      </text>
    </g>

    <!-- Bottom Caption Strip -->
    <text x="24" y="248" class="st-foot-note">
      {isFull
        ? 'Writes queued behind fixed 3,000 IOPS ceiling'
        : step === 2
          ? 'Aperture widened dynamically to absorb burst'
          : step === 3
            ? 'Scaled back down to baseline · zero overpay'
            : 'Dynamic two-way IOPS scaling armed'}
    </text>
  </g>

  <!-- Hover Inspection Pill -->
  {#if hoveredPane}
    {@const tipX = hoveredPane === 'cap' ? 132 : 662}
    <g transform="translate({tipX}, 8)" pointer-events="none" filter="url(#st-shadow)">
      <rect x="0" y="0" width="294" height="28" rx="8" fill="#071a31" />
      <circle cx="13" cy="14" r="2.8" fill="#34d399" />
      <text x="23" y="17.5" class="st-tooltip">
        {hoveredPane === 'cap'
          ? 'NVMe live resize · 100 → 120 → 144 GiB · 0 downtime'
          : 'Dynamic IOPS · scales 3,000 ↔ 6,000 with write load'}
      </text>
    </g>
  {/if}
</svg>

<style>
  .arch-svg {
    width: 100%;
    max-width: 1120px;
    height: 316px;
    display: block;
    user-select: none;
  }

  .st-card {
    cursor: pointer;
  }

  .st-card-title {
    font-family: var(--font-body);
    font-size: 14.5px;
    font-weight: 600;
    fill: #071a31;
    letter-spacing: -0.01em;
  }

  .st-metric-pill {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
  }

  .st-axis-tick {
    font-family: var(--font-mono);
    font-size: 9.5px;
    fill: #7a8c9e;
  }

  .st-cap-badge {
    font-family: var(--font-mono);
    font-size: 9.5px;
    font-weight: 600;
  }

  .st-foot-note {
    font-family: var(--font-body);
    font-size: 11.5px;
    fill: #5f6d77;
  }

  .st-tooltip {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 500;
    fill: #fbfcfe;
  }
</style>
