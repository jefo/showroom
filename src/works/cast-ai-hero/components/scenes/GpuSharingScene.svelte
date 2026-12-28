<script lang="ts">
  interface Props {
    step: number; // 0..3
    stepProgress: number;
    elapsed: number;
  }

  let { step, stepProgress, elapsed }: Props = $props();

  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const easeInOut = (t: number) => {
    const u = clamp(t, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  // Aligned 1:1 with Original Cast AI GPU cards (top header, clean schematic enclosure)
  const CARD_W = 326;
  const CARD_H = 246;
  const CARD_Y = 34;
  const CARD_X = [28, 381, 734] as const;
  const PAD_X = 16;
  const HEADER_H = 44;
  const WAFER_W = CARD_W - PAD_X * 2; // 294
  const WAFER_H = CARD_H - HEADER_H - 14; // 188

  interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
  }

  const SLOTS = {
    llm: { x: 0.025, y: 0.04, w: 0.52, h: 0.92 } as Rect,
    vision: { x: 0.575, y: 0.04, w: 0.4, h: 0.5 } as Rect,
    embed: { x: 0.575, y: 0.58, w: 0.4, h: 0.38 } as Rect,
  };

  function gpuWorld(gpuIdx: number, r: Rect) {
    const gx = CARD_X[gpuIdx] + PAD_X;
    const gy = CARD_Y + HEADER_H;
    return {
      x: gx + r.x * WAFER_W,
      y: gy + r.y * WAFER_H,
      w: r.w * WAFER_W,
      h: r.h * WAFER_H,
    };
  }

  // Snappy native cast.ai timing (~600ms slice, ~850ms direct glide, ~550ms reclaim)
  const vCut = $derived(step === 1 ? easeInOut(clamp(stepProgress / 0.16, 0, 1)) : step >= 2 ? 1 : 0);
  const hCut = $derived(step === 1 ? easeInOut(clamp((stepProgress - 0.14) / 0.16, 0, 1)) : step >= 2 ? 1 : 0);

  const visionT = $derived(
    step < 2 ? 0 : step >= 3 ? 1 : easeInOut(clamp((stepProgress - 0.02) / 0.3, 0, 1))
  );
  const embedT = $derived(
    step < 2 ? 0 : step >= 3 ? 1 : easeInOut(clamp((stepProgress - 0.09) / 0.32, 0, 1))
  );

  const reclaimT = $derived(step === 3 ? easeInOut(clamp(stepProgress / 0.22, 0, 1)) : 0);

  const llmPos = $derived(gpuWorld(0, SLOTS.llm));

  const visionStart = gpuWorld(1, { x: 0.035, y: 0.06, w: SLOTS.vision.w, h: SLOTS.vision.h });
  const visionEnd = gpuWorld(0, SLOTS.vision);
  const visionPos = $derived.by(() => {
    const t = visionT;
    return {
      x: lerp(visionStart.x, visionEnd.x, t),
      y: lerp(visionStart.y, visionEnd.y, t),
      w: visionEnd.w,
      h: visionEnd.h,
      lift: Math.sin(t * Math.PI) * 0.6,
    };
  });

  const embedStart = gpuWorld(2, { x: 0.035, y: 0.06, w: SLOTS.embed.w, h: SLOTS.embed.h });
  const embedEnd = gpuWorld(0, SLOTS.embed);
  const embedPos = $derived.by(() => {
    const t = embedT;
    return {
      x: lerp(embedStart.x, embedEnd.x, t),
      y: lerp(embedStart.y, embedEnd.y, t),
      w: embedEnd.w,
      h: embedEnd.h,
      lift: Math.sin(t * Math.PI) * 0.6,
    };
  });

  const gpu0SlotW = $derived(lerp(WAFER_W * 0.95, WAFER_W * SLOTS.llm.w, vCut));

  const LLM_ROWS = [
    [0.28, 0.22, 0.34],
    [0.2, 0.36, 0.26],
    [0.32, 0.2, 0.3],
    [0.24, 0.32, 0.24],
    [0.36, 0.24],
  ];
  const llmHead = $derived((elapsed * 4.0) % 16);
  const visionInnerW = $derived(visionPos.w - 16);
  const visionInnerH = $derived(visionPos.h - 26);
  const visionScanU = $derived((elapsed * 0.45) % 1);
  const embedInnerW = $derived(embedPos.w - 16);
  const embedInnerH = $derived(embedPos.h - 24);
  const embedHot = $derived(Math.floor(elapsed * 0.85) % 2);

  // Richer 10-point semantic vector constellation for Embed organ
  const EMBED_PTS = [
    { x: 0.14, y: 0.34, c: 0 },
    { x: 0.24, y: 0.7, c: 0 },
    { x: 0.33, y: 0.32, c: 0 },
    { x: 0.42, y: 0.62, c: 0 },
    { x: 0.58, y: 0.28, c: 1 },
    { x: 0.66, y: 0.68, c: 1 },
    { x: 0.76, y: 0.34, c: 1 },
    { x: 0.86, y: 0.62, c: 1 },
  ];
  const EMBED_EDGES = [
    [0, 1],
    [1, 2],
    [0, 2],
    [2, 3],
    [1, 3],
    [3, 4],
    [4, 5],
    [4, 6],
    [5, 6],
    [6, 7],
    [5, 7],
  ];

  type ModelId = 'llm' | 'vision' | 'embed';
  let hoveredModel = $state<ModelId | null>(null);
  const MODEL_META: Record<ModelId, { text: string; pos: () => { x: number; y: number; w: number; h: number } }> = {
    llm: { text: 'LLM · 42 GB VRAM · 53% isolated slice', pos: () => llmPos },
    vision: { text: 'Vision · 22 GB VRAM · 28% isolated slice', pos: () => visionPos },
    embed: { text: 'Embed · 14 GB VRAM · 19% isolated slice', pos: () => embedPos },
  };
</script>

<svg viewBox="0 0 1088 316" class="arch-svg" role="img" aria-label="Cast AI GPU sharing interactive explainer">
  <defs>
    <pattern id="gpu-stage-dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="11" cy="11" r="0.75" fill="#9fb2c8" opacity="0.28" />
    </pattern>
    <pattern id="gpu-wafer-die" width="22" height="22" patternUnits="userSpaceOnUse">
      <rect x="2" y="2" width="17" height="17" rx="2.5" fill="#edf2f9" stroke="#dfe7f2" stroke-width="0.65" />
    </pattern>
    <pattern id="gpu-idle-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="#c59457" stroke-width="0.85" opacity="0.25" />
    </pattern>
    <filter id="gpu-board-shadow" x="-6%" y="-8%" width="112%" height="122%">
      <feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#071a31" flood-opacity="0.055" />
    </filter>
    <filter id="gpu-tile-lift" x="-18%" y="-18%" width="136%" height="150%">
      <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#071a31" flood-opacity="0.14" />
    </filter>
  </defs>

  <rect x="0" y="0" width="1088" height="316" fill="#f7f9fc" />
  <rect x="0" y="0" width="1088" height="316" fill="url(#gpu-stage-dots)" />

  <!-- 3 Refined Schematic GPU Enclosures (Neutral hairline frames, Top headers, ZERO toy gold pins) -->
  {#each CARD_X as gx, gi}
    {@const isRetired = gi > 0 && (step === 3 || (gi === 1 && visionT > 0.94) || (gi === 2 && embedT > 0.94))}
    {@const op = gi > 0 ? 1 - reclaimT * 0.72 : 1}
    {@const yOff = gi > 0 ? reclaimT * 8 : 0}
    {@const dotCol = isRetired ? '#cbd5e1' : gi === 0 && step === 3 ? '#197a58' : '#83b49d'}

    <g transform="translate({gx}, {CARD_Y + yOff})" opacity={op}>
      <!-- Neutral architectural GPU enclosure -->
      <rect
        x="0"
        y="0"
        width={CARD_W}
        height={CARD_H}
        rx="16"
        fill={isRetired ? '#f4f7fb' : '#ffffff'}
        stroke="#dde5ef"
        stroke-width="1.1"
        stroke-dasharray={isRetired && step === 3 ? '5 4' : 'none'}
        filter={isRetired ? undefined : 'url(#gpu-board-shadow)'}
      />

      <!-- Top Native Cast AI Header -->
      <text x="18" y="29" class="gpu-title" fill={isRetired ? '#94a3b8' : '#071a31'}>
        GPU 0{gi + 1}
      </text>
      <text x={CARD_W - 28} y="28.5" text-anchor="end" class="gpu-metric tabular-nums">
        {#if gi === 0}
          {step === 3 ? '3 models · 94%' : vCut > 0.5 ? '3 slices' : '38% util'}
        {:else}
          {isRetired ? '0%' : gi === 1 ? '26% util' : '18% util'}
        {/if}
      </text>
      <circle cx={CARD_W - 16} cy="24.5" r="3.2" fill={dotCol} />

      <!-- Recessed Silicon Wafer Bed -->
      <rect x={PAD_X} y={HEADER_H} width={WAFER_W} height={WAFER_H} rx="10" fill="#f3f6fb" stroke="#e4ecf5" />
      <rect x={PAD_X + 2} y={HEADER_H + 2} width={WAFER_W - 4} height={WAFER_H - 4} rx="8" fill="url(#gpu-wafer-die)" opacity={isRetired ? 0.3 : 0.65} />

      <!-- Allocation Slots -->
      {#if gi === 0}
        <rect
          x={PAD_X + WAFER_W * 0.025}
          y={HEADER_H + WAFER_H * 0.04}
          width={gpu0SlotW}
          height={WAFER_H * 0.92}
          rx="9"
          fill={vCut > 0.5 ? 'rgba(6, 105, 253, 0.03)' : 'url(#gpu-idle-hatch)'}
          stroke={vCut > 0.5 ? 'rgba(6, 105, 253, 0.35)' : 'rgba(180, 123, 56, 0.48)'}
          stroke-width="1.15"
          stroke-dasharray={vCut > 0.5 ? 'none' : '4 3'}
        />
        {#if vCut > 0.65}
          <rect
            x={PAD_X + WAFER_W * SLOTS.vision.x}
            y={HEADER_H + WAFER_H * SLOTS.vision.y}
            width={WAFER_W * SLOTS.vision.w}
            height={WAFER_H * SLOTS.vision.h}
            rx="8"
            fill={visionT > 0.92 ? 'rgba(25, 122, 88, 0.03)' : 'rgba(25, 122, 88, 0.07)'}
            stroke="#197a58"
            stroke-opacity={visionT > 0.92 ? 0.35 : 0.65}
            stroke-width="1.2"
            stroke-dasharray={visionT > 0.92 ? 'none' : '4 3'}
            opacity={clamp((vCut - 0.65) / 0.35, 0, 1)}
          />
        {/if}
        {#if hCut > 0.2}
          <rect
            x={PAD_X + WAFER_W * SLOTS.embed.x}
            y={HEADER_H + WAFER_H * SLOTS.embed.y}
            width={WAFER_W * SLOTS.embed.w}
            height={WAFER_H * SLOTS.embed.h}
            rx="8"
            fill={embedT > 0.92 ? 'rgba(25, 122, 88, 0.03)' : 'rgba(25, 122, 88, 0.07)'}
            stroke="#197a58"
            stroke-opacity={embedT > 0.92 ? 0.35 : 0.65}
            stroke-width="1.2"
            stroke-dasharray={embedT > 0.92 ? 'none' : '4 3'}
            opacity={clamp((hCut - 0.2) / 0.8, 0, 1)}
          />
        {/if}

        <!-- Precision Optical Cut Lines (Step 1) -->
        {#if step === 1 && vCut > 0.02 && vCut < 0.98}
          <line x1={PAD_X + WAFER_W * 0.56} y1={HEADER_H + 4} x2={PAD_X + WAFER_W * 0.56} y2={HEADER_H + 4 + (WAFER_H - 8) * vCut} stroke="#0669fd" stroke-width="1.8" />
        {/if}
        {#if step === 1 && hCut > 0.02 && hCut < 0.98}
          <line x1={PAD_X + WAFER_W * 0.565} y1={HEADER_H + WAFER_H * 0.56} x2={PAD_X + WAFER_W * 0.565 + WAFER_W * 0.42 * hCut} y2={HEADER_H + WAFER_H * 0.56} stroke="#197a58" stroke-width="1.8" />
        {/if}
      {:else if !isRetired}
        <rect
          x={PAD_X + WAFER_W * 0.025}
          y={HEADER_H + WAFER_H * 0.04}
          width={WAFER_W * 0.95}
          height={WAFER_H * 0.92}
          rx="9"
          fill="url(#gpu-idle-hatch)"
          stroke="rgba(180, 123, 56, 0.45)"
          stroke-width="1.1"
          stroke-dasharray="4 3"
        />
      {:else}
        <rect x={CARD_W / 2 - 44} y={HEADER_H + WAFER_H / 2 - 13} width="88" height="26" rx="13" fill="#ffffff" stroke="#d9e2ec" />
        <text x={CARD_W / 2} y={HEADER_H + WAFER_H / 2 + 4} text-anchor="middle" class="gpu-reclaimed-tag">
          {step === 3 ? 'Removed' : 'Draining'}
        </text>
      {/if}
    </g>
  {/each}

  <!-- 1. LLM Cartridge (Unified Cast Blue Token Stream) -->
  <g
    transform="translate({llmPos.x}, {llmPos.y - (hoveredModel === 'llm' ? 2 : 0)})"
    class="gpu-tile"
    role="presentation"
    onmouseenter={() => (hoveredModel = 'llm')}
    onmouseleave={() => (hoveredModel = null)}
  >
    <rect x="0" y="0" width={llmPos.w} height={llmPos.h} rx="8.5" fill="#ffffff" stroke={hoveredModel === 'llm' ? '#0669fd' : 'rgba(6, 105, 253, 0.28)'} stroke-width={hoveredModel === 'llm' ? 1.45 : 1.05} />
    <rect x="2" y="2" width={llmPos.w - 4} height={llmPos.h - 4} rx="7" fill="#eef5ff" opacity="0.56" />
    <text x="10" y="17" class="gpu-model-title">LLM</text>
    <circle cx={llmPos.w - 10} cy="13" r="2.6" fill="#0669fd" />
    <g transform="translate(8, 28)">
      {#each LLM_ROWS as row, ri}
        {#each row as frac, ci}
          {@const idx = ri * 3 + ci}
          {@const prevSum = row.slice(0, ci).reduce((a, b) => a + b, 0)}
          {@const tx = prevSum * (llmPos.w - 22) + ci * 4}
          {@const tw = frac * (llmPos.w - 26)}
          {@const dist = llmHead - idx}
          {@const lit = dist >= 0}
          {@const isHead = dist >= 0 && dist < 1.1}
          <rect
            x={tx}
            y={ri * 25}
            width={tw}
            height="13"
            rx="3.2"
            fill={isHead ? '#197a58' : lit ? '#0669fd' : '#d8e6fa'}
            opacity={isHead ? 0.92 : lit ? Math.max(0.3, 0.74 - dist * 0.04) : 0.6}
          />
        {/each}
      {/each}
    </g>
  </g>

  <!-- 2. Vision Cartridge (Upgraded Multi-Reticle Optical Feature Scanner) -->
  <g
    transform="translate({visionPos.x}, {visionPos.y - visionPos.lift * 6 - (hoveredModel === 'vision' ? 2 : 0)})"
    filter={visionPos.lift > 0.06 || hoveredModel === 'vision' ? 'url(#gpu-tile-lift)' : undefined}
    class="gpu-tile"
    role="presentation"
    onmouseenter={() => (hoveredModel = 'vision')}
    onmouseleave={() => (hoveredModel = null)}
  >
    <rect x="0" y="0" width={visionPos.w} height={visionPos.h} rx="8" fill="#ffffff" stroke={hoveredModel === 'vision' ? '#0669fd' : 'rgba(6, 105, 253, 0.28)'} stroke-width={hoveredModel === 'vision' ? 1.45 : 1.05} />
    <rect x="2" y="2" width={visionPos.w - 4} height={visionPos.h - 4} rx="6.5" fill="#eef5ff" opacity="0.56" />
    <text x="9" y="16" class="gpu-model-title">Vision</text>
    <circle cx={visionPos.w - 9} cy="12" r="2.5" fill="#0669fd" />
    <g transform="translate(8, 22)">
      <rect x="0" y="0" width={visionInnerW} height={visionInnerH} rx="4.5" fill="#ffffff" stroke="#d5e2f4" stroke-width="0.9" />
      <!-- Calibrated horizon + grid -->
      <line x1="0" y1={visionInnerH * 0.5} x2={visionInnerW} y2={visionInnerH * 0.5} stroke="#e8eff8" stroke-dasharray="2 3" />
      <line x1={visionInnerW * 0.5} y1="0" x2={visionInnerW * 0.5} y2={visionInnerH} stroke="#e8eff8" stroke-dasharray="2 3" />
      <!-- Detection box 1 with corner reticles -->
      <rect x={visionInnerW * 0.1} y={visionInnerH * 0.16} width={visionInnerW * 0.36} height={visionInnerH * 0.66} rx="2" fill="rgba(6, 105, 253, 0.09)" stroke="#3887fd" stroke-width="1.1" />
      <circle cx={visionInnerW * 0.28} cy={visionInnerH * 0.49} r="2" fill="#0669fd" />
      <!-- Detection box 2 -->
      <rect x={visionInnerW * 0.54} y={visionInnerH * 0.26} width={visionInnerW * 0.34} height={visionInnerH * 0.54} rx="2" fill="rgba(25, 122, 88, 0.09)" stroke="#197a58" stroke-width="1.1" />
      <circle cx={visionInnerW * 0.71} cy={visionInnerH * 0.53} r="2" fill="#197a58" />
      <!-- Sweeping optical scan beam -->
      <line x1={visionScanU * visionInnerW} y1="1" x2={visionScanU * visionInnerW} y2={visionInnerH - 1} stroke="#0669fd" stroke-width="1.5" opacity="0.85" />
    </g>
  </g>

  <!-- 3. Embed Cartridge (Upgraded 8-Node Cosine Semantic Constellation) -->
  <g
    transform="translate({embedPos.x}, {embedPos.y - embedPos.lift * 6 - (hoveredModel === 'embed' ? 2 : 0)})"
    filter={embedPos.lift > 0.06 || hoveredModel === 'embed' ? 'url(#gpu-tile-lift)' : undefined}
    class="gpu-tile"
    role="presentation"
    onmouseenter={() => (hoveredModel = 'embed')}
    onmouseleave={() => (hoveredModel = null)}
  >
    <rect x="0" y="0" width={embedPos.w} height={embedPos.h} rx="8" fill="#ffffff" stroke={hoveredModel === 'embed' ? '#0669fd' : 'rgba(6, 105, 253, 0.28)'} stroke-width={hoveredModel === 'embed' ? 1.45 : 1.05} />
    <rect x="2" y="2" width={embedPos.w - 4} height={embedPos.h - 4} rx="6.5" fill="#eef5ff" opacity="0.56" />
    <text x="9" y="15" class="gpu-model-title">Embed</text>
    <circle cx={embedPos.w - 9} cy="11.5" r="2.5" fill="#0669fd" />
    <g transform="translate(8, 20)">
      <line x1="2" y1={embedInnerH * 0.5} x2={embedInnerW - 2} y2={embedInnerH * 0.5} stroke="#dde7f4" stroke-dasharray="2 3" />
      <line x1={embedInnerW * 0.5} y1="2" x2={embedInnerW * 0.5} y2={embedInnerH - 2} stroke="#dde7f4" stroke-dasharray="2 3" />
      {#each EMBED_EDGES as [a, b]}
        {@const pa = EMBED_PTS[a]}
        {@const pb = EMBED_PTS[b]}
        {@const active = pa.c === embedHot && pb.c === embedHot}
        <line
          x1={pa.x * embedInnerW}
          y1={pa.y * embedInnerH}
          x2={pb.x * embedInnerW}
          y2={pb.y * embedInnerH}
          stroke={active ? '#0669fd' : '#9fb7d6'}
          stroke-width={active ? 1.2 : 0.8}
          opacity={active ? 0.72 : 0.4}
        />
      {/each}
      {#each EMBED_PTS as pt}
        {@const hot = pt.c === embedHot}
        <circle
          cx={pt.x * embedInnerW}
          cy={pt.y * embedInnerH}
          r={hot ? 2.8 : 2.1}
          fill={hot ? '#0669fd' : '#ffffff'}
          stroke={hot ? '#0669fd' : '#6482a8'}
          stroke-width="1.1"
        />
      {/each}
    </g>
  </g>

  <!-- Hover Inspection Pill -->
  {#if hoveredModel}
    {@const info = MODEL_META[hoveredModel]}
    {@const b = info.pos()}
    {@const tipW = 246}
    {@const tipX = clamp(b.x + b.w / 2 - tipW / 2, 16, 1088 - tipW - 16)}
    {@const tipY = Math.max(8, b.y - 36)}
    <g transform="translate({tipX}, {tipY})" pointer-events="none" filter="url(#gpu-tile-lift)">
      <rect x="0" y="0" width={tipW} height="28" rx="8" fill="#071a31" />
      <circle cx="13" cy="14" r="2.8" fill="#34d399" />
      <text x="23" y="17.5" class="gpu-tooltip-text">{info.text}</text>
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

  .gpu-tile {
    cursor: pointer;
  }

  .gpu-title {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .gpu-metric {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    fill: #64748b;
  }

  .gpu-model-title {
    font-family: var(--font-body);
    font-size: 11.5px;
    font-weight: 600;
    fill: #071a31;
  }

  .gpu-reclaimed-tag {
    font-family: var(--font-body);
    font-size: 11.5px;
    font-weight: 500;
    fill: #64748b;
  }

  .gpu-tooltip-text {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 500;
    fill: #fbfcfe;
  }
</style>
