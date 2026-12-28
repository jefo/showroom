<script lang="ts">
  interface Props {
    step: number; // 0..3
    stepProgress: number; // 0..1
    elapsed: number; // continuous seconds
  }

  let { step, stepProgress, elapsed }: Props = $props();

  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeInOut = (t: number) => {
    const u = clamp(t, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  // Aligned 1:1 with Original Cast AI top-header Node cards (1088x316)
  const BAY_W = 246;
  const BAY_H = 286;
  const BAY_Y = 14;
  const BAY_X = [18, 286, 554, 822] as const;
  const PAD_X = 12;
  const HEADER_H = 44; // Top header mirrors cast.ai native scan order
  const INNER_W = BAY_W - PAD_X * 2; // 222
  const INNER_H = BAY_H - HEADER_H - 12; // 230

  type WorkloadKind = 'api' | 'worker' | 'queue' | 'inference' | 'batch' | 'scheduler';

  interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
  }

  interface Spec {
    id: WorkloadKind;
    label: string;
    inspectBefore: string;
    inspectAfter: string;
    startNode: number;
    endNode: number;
    bloated: Rect;
    tightStart: Rect;
    packed: Rect;
    scanThreshold: number;
    moveDelay: number;
    arcLiftY?: number;
    phase: number;
  }

  const SPECS: readonly Spec[] = [
    {
      id: 'api',
      label: 'API service',
      inspectBefore: 'Req 2.0 vCPU · Used 0.8 vCPU (60% idle)',
      inspectAfter: 'Right-sized 0.9 vCPU · Burst headroom active',
      startNode: 0,
      endNode: 0,
      bloated: { x: 0.03, y: 0.03, w: 0.94, h: 0.45 },
      tightStart: { x: 0.03, y: 0.03, w: 0.56, h: 0.45 },
      packed: { x: 0.03, y: 0.03, w: 0.56, h: 0.45 },
      scanThreshold: 0.08,
      moveDelay: 0,
      phase: 0.3,
    },
    {
      id: 'worker',
      label: 'Worker',
      inspectBefore: 'Req 1.6 vCPU · Used 0.5 vCPU (68% idle)',
      inspectAfter: 'Right-sized 0.6 vCPU · Co-located on Node 01',
      startNode: 0,
      endNode: 0,
      bloated: { x: 0.03, y: 0.52, w: 0.94, h: 0.45 },
      tightStart: { x: 0.03, y: 0.52, w: 0.35, h: 0.45 },
      packed: { x: 0.62, y: 0.03, w: 0.35, h: 0.45 },
      scanThreshold: 0.14,
      moveDelay: 0.02,
      phase: 1.4,
    },
    {
      id: 'inference',
      label: 'Inference',
      inspectBefore: 'Req 4.0 GiB · Used 1.9 GiB (52% idle)',
      inspectAfter: 'Right-sized 2.1 GiB · Packed on Node 02',
      startNode: 1,
      endNode: 1,
      bloated: { x: 0.03, y: 0.03, w: 0.94, h: 0.45 },
      tightStart: { x: 0.03, y: 0.03, w: 0.56, h: 0.45 },
      packed: { x: 0.41, y: 0.52, w: 0.56, h: 0.45 },
      scanThreshold: 0.34,
      moveDelay: 0.06,
      phase: 2.6,
    },
    {
      id: 'batch',
      label: 'Batch',
      inspectBefore: 'Req 2.0 vCPU · Used 0.6 vCPU (70% idle)',
      inspectAfter: 'Right-sized 0.7 vCPU · Zero throttling',
      startNode: 1,
      endNode: 1,
      bloated: { x: 0.03, y: 0.52, w: 0.94, h: 0.45 },
      tightStart: { x: 0.03, y: 0.52, w: 0.35, h: 0.45 },
      packed: { x: 0.03, y: 0.52, w: 0.35, h: 0.45 },
      scanThreshold: 0.38,
      moveDelay: 0,
      phase: 3.8,
    },
    {
      id: 'queue',
      label: 'Queue',
      inspectBefore: 'Req 3.0 GiB · Used 1.4 GiB (Node 03)',
      inspectAfter: 'Migrated live Node 03 → Node 01 (0 drops)',
      startNode: 2,
      endNode: 0,
      bloated: { x: 0.03, y: 0.03, w: 0.94, h: 0.68 },
      tightStart: { x: 0.03, y: 0.03, w: 0.94, h: 0.45 },
      packed: { x: 0.03, y: 0.52, w: 0.94, h: 0.45 },
      scanThreshold: 0.58,
      moveDelay: 0.14,
      arcLiftY: 22,
      phase: 5.0,
    },
    {
      id: 'scheduler',
      label: 'Scheduler',
      inspectBefore: 'Req 2.4 GiB · Used 0.9 GiB (Node 04)',
      inspectAfter: 'Migrated live Node 04 → Node 02 (0 drops)',
      startNode: 3,
      endNode: 1,
      bloated: { x: 0.03, y: 0.03, w: 0.94, h: 0.68 },
      tightStart: { x: 0.03, y: 0.03, w: 0.94, h: 0.45 },
      packed: { x: 0.03, y: 0.03, w: 0.94, h: 0.45 },
      scanThreshold: 0.78,
      moveDelay: 0.38,
      arcLiftY: 16,
      phase: 0.9,
    },
  ];

  function toWorld(nodeIdx: number, r: Rect) {
    const bx = BAY_X[nodeIdx] + PAD_X;
    const by = BAY_Y + HEADER_H;
    return {
      x: bx + r.x * INNER_W,
      y: by + r.y * INNER_H,
      w: r.w * INNER_W,
      h: r.h * INNER_H,
    };
  }

  // Fast native cast.ai timing (~650ms resize, ~900ms direct relocation, ~550ms reclaim)
  const apiBurst = $derived(
    step === 1 && stepProgress > 0.28 && stepProgress < 0.78
      ? Math.sin(clamp((stepProgress - 0.28) / 0.5, 0, 1) * Math.PI)
      : 0
  );

  const reclaimT = $derived(step === 3 ? easeInOut(clamp(stepProgress / 0.22, 0, 1)) : 0);
  const optimizedGlow = $derived(step === 3 ? easeOut(clamp(stepProgress / 0.25, 0, 1)) : 0);

  const poses = $derived.by(() => {
    return SPECS.map((spec, idx) => {
      const bloated = toWorld(spec.startNode, spec.bloated);
      const tight = toWorld(spec.startNode, spec.tightStart);
      const packed = toWorld(spec.endNode, spec.packed);

      // Step 1: snappy ~650ms simultaneous right-size (tiny 30ms stagger per tile)
      let rightSize = 0;
      if (step === 1) {
        const delay = idx * 0.015;
        rightSize = easeOut(clamp((stepProgress - delay) / 0.24, 0, 1));
      } else if (step >= 2) {
        rightSize = 1;
      }

      const w = lerp(bloated.w, tight.w, rightSize);
      const h = lerp(bloated.h, tight.h, rightSize);
      let x = lerp(bloated.x, tight.x, rightSize);
      let y = lerp(bloated.y, tight.y, rightSize);
      let lift = 0;

      const moves =
        spec.startNode !== spec.endNode ||
        spec.tightStart.x !== spec.packed.x ||
        spec.tightStart.y !== spec.packed.y;

      // Step 2: clean direct ~900ms relocation (no arrows, no ghost clutter — pure cast.ai glide!)
      if (moves && step >= 2) {
        const isCross = spec.startNode !== spec.endNode;
        const delay = isCross ? (spec.id === 'queue' ? 0.03 : 0.09) : 0;
        const moveDur = isCross ? 0.32 : 0.22;
        const t = step >= 3 ? 1 : easeInOut(clamp((stepProgress - delay) / moveDur, 0, 1));

        x = lerp(tight.x, packed.x, t);
        y = lerp(tight.y, packed.y, t);
        lift = Math.sin(t * Math.PI) * (isCross ? 0.65 : 0.2);
      }

      return {
        spec,
        x,
        y,
        w,
        h,
        tightW: tight.w,
        tightH: tight.h,
        rightSize,
        bloat: 1 - rightSize,
        burst: spec.id === 'api' ? apiBurst : 0,
        lift,
      };
    });
  });

  function buildApiWave(w: number, h: number, t: number, burst: number) {
    const steps = 24;
    const baseY = h * 0.78;
    const amp = h * (0.24 + burst * 0.34);
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = 8 + u * (w - 16);
      const wave =
        Math.sin(u * Math.PI * 3.2 - t * 3.4) * 0.44 +
        Math.sin(u * Math.PI * 6.4 + t * 2.1) * 0.2 +
        Math.exp(-Math.pow((u - 0.56) * 5.0, 2)) * (0.4 + burst * 1.15);
      const py = clamp(baseY - (0.34 + wave * 0.66) * amp, 7, h - 5);
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    const line = `M ${pts.join(' L ')}`;
    const fill = `M 8,${(h - 4).toFixed(1)} L ${pts.join(' L ')} L ${(w - 8).toFixed(1)},${(h - 4).toFixed(1)} Z`;
    const curU = (t * 0.38) % 1;
    const curX = 8 + curU * (w - 16);
    const curW =
      Math.sin(curU * Math.PI * 3.2 - t * 3.4) * 0.44 +
      Math.sin(curU * Math.PI * 6.4 + t * 2.1) * 0.2 +
      Math.exp(-Math.pow((curU - 0.56) * 5.0, 2)) * (0.4 + burst * 1.15);
    const curY = clamp(baseY - (0.34 + curW * 0.66) * amp, 7, h - 5);
    return { line, fill, curX, curY };
  }

  let hoveredId = $state<WorkloadKind | null>(null);
  const hoveredPose = $derived(poses.find((p) => p.spec.id === hoveredId) ?? null);
</script>

<svg viewBox="0 0 1088 316" class="arch-svg" role="img" aria-label="Cast AI Workloads and nodes interactive explainer">
  <defs>
    <!-- Ultra-subtle Stripe/Linear drafting surface dots -->
    <pattern id="wl-stage-dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="11" cy="11" r="0.75" fill="#9fb2c8" opacity="0.28" />
    </pattern>

    <!-- Restrained warm sand drafting texture for idle requested space -->
    <pattern id="wl-waste-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="#c59457" stroke-width="0.9" opacity="0.26" />
    </pattern>

    <linearGradient id="wl-scan-trail" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0669fd" stop-opacity="0" />
      <stop offset="72%" stop-color="#0669fd" stop-opacity="0.09" />
      <stop offset="100%" stop-color="#0669fd" stop-opacity="0.22" />
    </linearGradient>

    <linearGradient id="wl-arc-grad" gradientUnits="userSpaceOnUse" x1="200" y1="0" x2="900" y2="0">
      <stop offset="0%" stop-color="#197a58" stop-opacity="0.92" />
      <stop offset="50%" stop-color="#0669fd" stop-opacity="0.88" />
      <stop offset="100%" stop-color="#0669fd" stop-opacity="0.25" />
    </linearGradient>

    <linearGradient id="wl-api-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color={apiBurst > 0.12 ? '#197a58' : '#0669fd'} stop-opacity="0.2" />
      <stop offset="100%" stop-color={apiBurst > 0.12 ? '#197a58' : '#0669fd'} stop-opacity="0.01" />
    </linearGradient>

    <filter id="wl-bay-shadow" x="-6%" y="-6%" width="112%" height="118%">
      <feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#071a31" flood-opacity="0.055" />
    </filter>

    <filter id="wl-tile-shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="2" stdDeviation="3.5" flood-color="#071a31" flood-opacity="0.065" />
    </filter>

    <filter id="wl-lift-shadow" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="12" stdDeviation="11" flood-color="#071a31" flood-opacity="0.14" />
    </filter>
  </defs>

  <!-- Crisp cool-paper architectural stage -->
  <rect x="0" y="0" width="1088" height="316" fill="#f7f9fc" />
  <rect x="0" y="0" width="1088" height="316" fill="url(#wl-stage-dots)" />

  <!-- 4 Neutral Architectural Node Cards (Top Header matching live cast.ai!) -->
  {#each BAY_X as bx, idx}
    {@const isExtra = idx >= 2}
    {@const drained = isExtra && (step === 3 || (step === 2 && ((idx === 2 && stepProgress > 0.34) || (idx === 3 && stepProgress > 0.4))))}
    {@const bayOpacity = isExtra ? 1 - reclaimT * 0.72 : 1}
    {@const bayYOff = isExtra ? reclaimT * 8 : 0}
    {@const utilPct = drained ? 0 : step === 3 && !isExtra ? 94 : step === 0 ? (idx < 2 ? 44 : 28) : 64}
    {@const dotCol = drained ? '#cbd5e1' : optimizedGlow > 0.25 && !isExtra ? '#197a58' : '#83b49d'}

    <g transform="translate({bx}, {BAY_Y + bayYOff})" opacity={bayOpacity}>
      <!-- Neutral crisp container (ZERO loud colored borders!) -->
      <rect
        x="0"
        y="0"
        width={BAY_W}
        height={BAY_H}
        rx="16"
        fill={drained ? '#f4f7fb' : '#ffffff'}
        stroke={drained ? '#dce4ee' : '#dde5ef'}
        stroke-width="1.1"
        stroke-dasharray={drained && step === 3 ? '5 4' : 'none'}
        filter={drained ? undefined : 'url(#wl-bay-shadow)'}
      />

      <!-- Top Native Cast AI Header (Sentence-case Soehne + subtle utilization meter) -->
      <text x="16" y="29" class="wl-node-title" fill={drained ? '#94a3b8' : '#071a31'}>
        Node 0{idx + 1}
      </text>
      {#if !drained}
        <text x={BAY_W - 28} y="28.5" text-anchor="end" class="wl-util-num tabular-nums">
          {utilPct}%
        </text>
      {/if}
      <circle cx={BAY_W - 16} cy="24.5" r="3.2" fill={dotCol} />

      <!-- Recessed Architectural Well -->
      <rect
        x={PAD_X}
        y={HEADER_H}
        width={INNER_W}
        height={INNER_H}
        rx="10"
        fill={drained ? '#eef2f7' : '#f4f7fb'}
        stroke="#e5ecf4"
        stroke-width="1"
      />

      <!-- Subtle 2x2 slot guidelines -->
      <line x1={PAD_X + INNER_W * 0.5} y1={HEADER_H + 6} x2={PAD_X + INNER_W * 0.5} y2={HEADER_H + INNER_H - 6} stroke="#dfe7f1" stroke-dasharray="3 5" stroke-width="0.85" opacity={drained ? 0.3 : 0.65} />
      <line x1={PAD_X + 6} y1={HEADER_H + INNER_H * 0.5} x2={PAD_X + INNER_W - 6} y2={HEADER_H + INNER_H * 0.5} stroke="#dfe7f1" stroke-dasharray="3 5" stroke-width="0.85" opacity={drained ? 0.3 : 0.65} />

      <!-- Clean sentence-case reclaimed state -->
      {#if drained}
        <g opacity={step === 3 ? 0.92 : 0.72}>
          <rect x={BAY_W / 2 - 46} y={HEADER_H + INNER_H / 2 - 13} width="92" height="26" rx="13" fill="#ffffff" stroke="#d9e2ec" />
          <text x={BAY_W / 2} y={HEADER_H + INNER_H / 2 + 4} text-anchor="middle" class="wl-reclaimed-tag">
            {step === 3 ? 'Removed' : 'Draining'}
          </text>
        </g>
      {/if}
    </g>
  {/each}

  <!-- 6 Live Semantic Workload Cartridges (Unified Monochrome Cast Blue Language!) -->
  {#each poses as p (p.spec.id)}
    {@const isHovered = hoveredId === p.spec.id}
    {@const organW = Math.min(p.w - 8, p.tightW - 8)}
    {@const organH = Math.max(36, Math.min(p.h - 26, p.tightH - 26))}
    {@const liftY = -p.lift * 6 - (isHovered ? 2 : 0)}
    {@const isOpt = p.rightSize > 0.65}
    {@const brandInk = p.burst > 0.14 ? '#197a58' : '#0669fd'}
    {@const cardStroke = isHovered
      ? '#0669fd'
      : p.burst > 0.14
        ? 'rgba(25, 122, 88, 0.45)'
        : isOpt
          ? 'rgba(7, 26, 49, 0.12)'
          : 'rgba(180, 123, 56, 0.42)'}

    <g
      transform="translate({p.x}, {p.y + liftY})"
      class="wl-tile"
      role="presentation"
      onmouseenter={() => (hoveredId = p.spec.id)}
      onmouseleave={() => (hoveredId = null)}
    >
      <!-- Outer Footprint Card -->
      <rect
        x="0"
        y="0"
        width={p.w}
        height={p.h}
        rx="9"
        fill="#ffffff"
        stroke={cardStroke}
        stroke-width={isHovered || p.lift > 0.05 ? 1.45 : 1.05}
        stroke-dasharray={!isOpt && p.bloat > 0.35 ? '3.5 2.5' : 'none'}
        filter={p.lift > 0.08 || isHovered ? 'url(#wl-lift-shadow)' : 'url(#wl-tile-shadow)'}
      />

      <!-- Organic Idle Headroom Drafting Hatch (NO repetitive 'IDLE AIR' text stickers!) -->
      {#if p.bloat > 0.04}
        <rect
          x="1"
          y="1"
          width={p.w - 2}
          height={p.h - 2}
          rx="8"
          fill="rgba(217, 159, 89, 0.065)"
          opacity={p.bloat}
        />
        <rect
          x="1"
          y="1"
          width={p.w - 2}
          height={p.h - 2}
          rx="8"
          fill="url(#wl-waste-hatch)"
          opacity={p.bloat * 0.95}
        />
        <!-- Crisp Solid Real-Footprint Inner Surface -->
        <rect
          x="1.5"
          y="1.5"
          width={Math.min(p.w - 3, p.tightW - 3)}
          height={Math.min(p.h - 3, p.tightH - 3)}
          rx="7.5"
          fill="#ffffff"
          stroke="rgba(6, 105, 253, 0.22)"
          stroke-width="0.9"
          opacity={p.bloat}
        />
      {/if}

      <!-- Subtle Cool Cast-Blue Surface Wash inside Real Organ Area -->
      <rect
        x="2"
        y="2"
        width={Math.min(p.w - 4, p.tightW - 4)}
        height={Math.min(p.h - 4, p.tightH - 4)}
        rx="7.5"
        fill={p.burst > 0.14 ? '#e6f5ee' : '#eef5ff'}
        opacity={0.45 + p.rightSize * 0.12}
      />

      <!-- Sentence-Case Entity Title + Minimal Status Dot -->
      <text x="10" y="16.5" class="wl-tile-title">
        {p.spec.label}
      </text>
      {#if p.burst > 0.22}
        <text x={Math.min(p.w, p.tightW) - 16} y="16" text-anchor="end" class="wl-burst-tag">
          Burst ok
        </text>
      {/if}
      <circle
        cx={Math.min(p.w, p.tightW) - 9}
        cy="13"
        r="2.6"
        fill={p.burst > 0.14 ? '#197a58' : isOpt ? '#0669fd' : '#c59457'}
      />

      <!-- 6 Refined Architectural Semantic Organs (Unified Monochrome Cast Blue) -->
      <g transform="translate(4, 22)">
        {#if p.spec.id === 'api'}
          {@const wave = buildApiWave(organW, organH, elapsed + p.spec.phase, p.burst)}
          <line x1="8" y1={organH * 0.3} x2={organW - 8} y2={organH * 0.3} stroke={p.burst > 0.15 ? 'rgba(25,122,88,0.4)' : '#d6e3f3'} stroke-dasharray="2.5 3" stroke-width="0.9" />
          <line x1="8" y1={organH * 0.6} x2={organW - 8} y2={organH * 0.6} stroke="#e3ebf5" stroke-width="0.85" />
          <path d={wave.fill} fill="url(#wl-api-fill)" />
          <path d={wave.line} fill="none" stroke={brandInk} stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx={wave.curX} cy={wave.curY} r="2.8" fill="#ffffff" stroke={brandInk} stroke-width="1.6" />

        {:else if p.spec.id === 'worker'}
          <!-- Upgraded 4x3 Precision Parallel Thread Lattice -->
          {@const cols = 4}
          {@const rows = 3}
          {@const gap = 3.5}
          {@const cellW = (organW - 14 - gap * (cols - 1)) / cols}
          {@const cellH = Math.min(11, (organH - 14 - gap * (rows - 1)) / rows)}
          {@const ox = 7}
          {@const oy = (organH - (rows * cellH + gap * (rows - 1))) / 2}
          {#each Array.from({ length: 12 }) as _, idx}
            {@const r = Math.floor(idx / cols)}
            {@const c = idx % cols}
            {@const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.1 + r * 1.4 - c * 0.8)}
            {@const active = pulse > 0.34}
            <rect
              x={ox + c * (cellW + gap)}
              y={oy + r * (cellH + gap)}
              width={cellW}
              height={cellH}
              rx="2.5"
              fill={active ? '#0669fd' : '#dce8fa'}
              fill-opacity={active ? 0.22 + pulse * 0.6 : 0.72}
            />
          {/each}

        {:else if p.spec.id === 'queue'}
          {@const laneW = organW - 20}
          {#each [organH * 0.34, organH * 0.7] as ly, li}
            <line x1="10" y1={ly - 6.5} x2={organW - 10} y2={ly - 6.5} stroke="#d7e4f5" stroke-width="0.9" />
            <line x1="10" y1={ly + 6.5} x2={organW - 10} y2={ly + 6.5} stroke="#d7e4f5" stroke-width="0.9" />
            {#each [0, 1, 2, 3, 4] as pi}
              {@const speed = li === 0 ? 0.24 : 0.19}
              {@const u = (pi / 5 + elapsed * speed + li * 0.3) % 1}
              {@const px = 10 + u * (laneW - 20)}
              {@const edgeFade = Math.min(1, u * 7, (1 - u) * 7)}
              <rect
                x={px}
                y={ly - 4.2}
                width="18"
                height="8.4"
                rx="2.5"
                fill={u > 0.78 ? '#197a58' : '#0669fd'}
                opacity={edgeFade * (0.42 + (pi % 2) * 0.36)}
              />
            {/each}
          {/each}

        {:else if p.spec.id === 'inference'}
          {@const layers = [[0.24, 0.5, 0.76], [0.18, 0.4, 0.62, 0.84], [0.28, 0.52, 0.76]]}
          {@const xs = [organW * 0.18, organW * 0.5, organW * 0.82]}
          {@const wavePos = ((elapsed * 0.7 + p.spec.phase * 0.3) % 1.4) - 0.2}
          {#each layers[0] as y0}
            {#each layers[1] as y1}
              {@const g0 = Math.max(0, 1 - Math.abs(wavePos - 0.34) * 3.2)}
              <line x1={xs[0]} y1={y0 * organH} x2={xs[1]} y2={y1 * organH} stroke="#3887fd" stroke-opacity={0.14 + g0 * 0.48} stroke-width={0.85 + g0 * 0.8} />
            {/each}
          {/each}
          {#each layers[1] as y1}
            {#each layers[2] as y2}
              {@const g1 = Math.max(0, 1 - Math.abs(wavePos - 0.68) * 3.2)}
              <line x1={xs[1]} y1={y1 * organH} x2={xs[2]} y2={y2 * organH} stroke="#0669fd" stroke-opacity={0.14 + g1 * 0.52} stroke-width={0.85 + g1 * 0.8} />
            {/each}
          {/each}
          {#each layers as ys, li}
            {#each ys as yf}
              {@const lu = li === 0 ? 0.16 : li === 1 ? 0.5 : 0.84}
              {@const fire = Math.max(0, 1 - Math.abs(wavePos - lu) * 3.4)}
              <circle cx={xs[li]} cy={yf * organH} r={2.8 + fire * 1} fill={fire > 0.35 ? '#0669fd' : '#ffffff'} stroke="#3887fd" stroke-width="1.25" />
            {/each}
          {/each}

        {:else if p.spec.id === 'batch'}
          {@const trackW = organW - 12}
          {@const rowH = (organH - 10) / 4}
          {#each [0, 1, 2, 3] as ti}
            {@const cy = 5 + ti * rowH + rowH / 2}
            {@const progV = (elapsed * 0.3 + ti * 0.25) % 1}
            {@const segW = (trackW - 6) / 3}
            {#each [0, 1, 2] as si}
              {@const sx = 6 + si * (segW + 3)}
              {@const fill = clamp((progV * trackW - si * (segW + 3)) / segW, 0, 1)}
              <rect x={sx} y={cy - 3} width={segW} height="6" rx="2" fill="#dce8fa" />
              {#if fill > 0.03}
                <rect x={sx} y={cy - 3} width={segW * fill} height="6" rx="2" fill={fill > 0.95 ? '#197a58' : '#0669fd'} opacity="0.8" />
              {/if}
            {/each}
          {/each}

        {:else if p.spec.id === 'scheduler'}
          <!-- Upgraded Precision Instrument Dial + Calibrated Cron Timeline -->
          {@const dialR = Math.min(organH * 0.36, 20)}
          {@const dialCx = Math.max(dialR + 12, organW * 0.18)}
          {@const dialCy = organH * 0.5}
          {@const angle = (elapsed * 1.7 + p.spec.phase) % (Math.PI * 2) - Math.PI / 2}
          {@const railX0 = dialCx + dialR + 14}
          {@const railX1 = organW - 12}
          {@const railW = Math.max(40, railX1 - railX0)}
          {@const sweepU = (elapsed * 0.38 + 0.1) % 1}
          {@const sweepX = railX0 + sweepU * railW}
          <!-- Dial outer ring + 12 precision ticks -->
          <circle cx={dialCx} cy={dialCy} r={dialR} fill="#ffffff" stroke="#c8daf5" stroke-width="1.2" />
          {#each Array.from({ length: 12 }) as _, ki}
            {@const a = (ki / 12) * Math.PI * 2}
            {@const r0 = ki % 3 === 0 ? dialR - 4.5 : dialR - 2.6}
            <line
              x1={dialCx + Math.cos(a) * r0}
              y1={dialCy + Math.sin(a) * r0}
              x2={dialCx + Math.cos(a) * (dialR - 1)}
              y2={dialCy + Math.sin(a) * (dialR - 1)}
              stroke="#6482a8"
              stroke-width={ki % 3 === 0 ? 1.2 : 0.75}
              opacity={ki % 3 === 0 ? 0.85 : 0.45}
            />
          {/each}
          <line x1={dialCx} y1={dialCy} x2={dialCx + Math.cos(angle) * (dialR - 5.5)} y2={dialCy + Math.sin(angle) * (dialR - 5.5)} stroke="#071a31" stroke-width="1.5" stroke-linecap="round" />
          <circle cx={dialCx} cy={dialCy} r="2" fill="#0669fd" />

          <!-- Cron trigger timeline with graduated baseline and pulse bars -->
          <rect x={railX0} y={dialCy - 10} width={railW} height="20" rx="5" fill="#ffffff" stroke="#dce7f5" stroke-width="0.9" />
          {#each [0, 1, 2, 3, 4, 5] as ti}
            {@const u = (ti + 0.5) / 6}
            {@const tx = railX0 + u * railW}
            {@const hit = Math.max(0, 1 - Math.abs(sweepU - u) * 5.5)}
            <rect
              x={tx - 2.2}
              y={dialCy - 4 - hit * 4.5}
              width="4.4"
              height={8 + hit * 9}
              rx="2"
              fill={hit > 0.28 ? '#197a58' : '#3887fd'}
              opacity={0.35 + hit * 0.65}
            />
          {/each}
          <line x1={sweepX} y1={dialCy - 12} x2={sweepX} y2={dialCy + 12} stroke="#0669fd" stroke-width="1.3" opacity="0.85" />
        {/if}
      </g>
    </g>
  {/each}

  <!-- Native Web Hover Inspection Pill (PC-grade interactive affordance!) -->
  {#if hoveredPose}
    {@const tipW = 290}
    {@const tipX = clamp(hoveredPose.x + hoveredPose.w / 2 - tipW / 2, 16, 1088 - tipW - 16)}
    {@const tipY = hoveredPose.y > 140 ? hoveredPose.y - 38 : hoveredPose.y + hoveredPose.h + 10}
    <g transform="translate({tipX}, {tipY})" pointer-events="none" filter="url(#wl-lift-shadow)">
      <rect x="0" y="0" width={tipW} height="30" rx="8" fill="#071a31" />
      <circle cx="13" cy="15" r="3" fill={hoveredPose.rightSize > 0.5 ? '#34d399' : '#fbbf24'} />
      <text x="24" y="18.5" class="wl-tooltip-text">
        {hoveredPose.rightSize > 0.5 ? hoveredPose.spec.inspectAfter : hoveredPose.spec.inspectBefore}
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

  .wl-tile {
    cursor: pointer;
  }

  .wl-node-title {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .wl-util-num {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    fill: #64748b;
  }

  .wl-tile-title {
    font-family: var(--font-body);
    font-size: 11.5px;
    font-weight: 600;
    fill: #071a31;
    letter-spacing: -0.01em;
  }

  .wl-burst-tag {
    font-family: var(--font-body);
    font-size: 10px;
    font-weight: 600;
    fill: #197a58;
  }

  .wl-reclaimed-tag {
    font-family: var(--font-body);
    font-size: 11.5px;
    font-weight: 500;
    fill: #64748b;
  }

  .wl-tooltip-text {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 500;
    fill: #fbfcfe;
  }
</style>
