<script lang="ts">
  interface Props {
    step: number; // 0..3
    stepProgress: number;
    elapsed: number;
  }

  let { step, stepProgress, elapsed }: Props = $props();

  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const APPS = [
    { name: 'Checkout API', cy: 112 },
    { name: 'Catalog Read', cy: 148 },
    { name: 'User Profile', cy: 184 },
    { name: 'Search Service', cy: 220 },
  ];

  // Step 0: Clean direct connections (NO broken semi-transparent ghost box in center!)
  // Step 1: Database Optimizer card smoothly slides/expands inline
  // Step 2: Query Cache intercepts 74% repeated reads (calm sage bounce-back!)
  // Step 3: Connection Multiplexer collapses 480 -> 40 sockets; DB CPU ring drops 88% -> 31%
  const proxyIn = $derived(step === 0 ? 0 : step === 1 ? easeOut(clamp(stepProgress / 0.26, 0, 1)) : 1);
  const cacheActive = $derived(step < 2 ? 0 : step === 2 ? easeOut(clamp(stepProgress / 0.26, 0, 1)) : 1);
  const poolActive = $derived(step < 3 ? 0 : easeOut(clamp(stepProgress / 0.26, 0, 1)));

  const dbCpu = $derived(
    Math.round(
      step === 0
        ? 88
        : step === 1
          ? lerp(88, 76, proxyIn)
          : step === 2
            ? lerp(76, 44, cacheActive)
            : lerp(44, 31, poolActive)
    )
  );
  const dbConns = $derived(Math.round(step < 3 ? 480 : lerp(480, 40, poolActive)));
  const activeSocketDots = $derived(Math.max(2, Math.round((dbConns / 480) * 24)));

  // Circular CPU gauge circumference (r = 24)
  const RING_C = 2 * Math.PI * 24;
  const ringOffset = $derived(RING_C * (1 - dbCpu / 100));

  let hoveredZone = $state<'proxy' | 'db' | null>(null);
</script>

<svg viewBox="0 0 1088 316" class="arch-svg" role="img" aria-label="Cast AI Database Optimizer interactive explainer">
  <defs>
    <pattern id="db-dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="11" cy="11" r="0.75" fill="#9fb2c8" opacity="0.28" />
    </pattern>
    <filter id="db-shadow" x="-8%" y="-8%" width="116%" height="122%">
      <feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#071a31" flood-opacity="0.055" />
    </filter>
  </defs>

  <rect x="0" y="0" width="1088" height="316" fill="#f7f9fc" />
  <rect x="0" y="0" width="1088" height="316" fill="url(#db-dots)" />

  <!-- Data Bus Lines: Apps (x=316) -> Proxy (414..674) -> Primary DB (x=768) -->
  {#each APPS as app, ai}
    {#if proxyIn < 0.08}
      <!-- Step 0: Clean Direct Unoptimized Paths (ZERO ghost box overlap!) -->
      <line x1="316" y1={app.cy} x2="768" y2={app.cy} stroke="#d4deea" stroke-width="1.35" stroke-dasharray="4 4" />
      {@const u = (elapsed * 0.62 + ai * 0.27) % 1}
      <circle cx={lerp(318, 766, u)} cy={app.cy} r="3.2" fill="#c2415c" opacity={Math.sin(u * Math.PI) * 0.8} />
    {:else}
      <!-- Steps 1..3: Routed Through Inline Proxy -->
      <path
        d="M 316 {app.cy} C 356 {app.cy}, 372 {118 + ai * 26}, 414 {118 + ai * 26}"
        fill="none"
        stroke={cacheActive > 0.3 && (ai === 1 || ai === 3) ? '#197a58' : '#a8bad0'}
        stroke-width="1.35"
        stroke-dasharray={cacheActive > 0.3 && (ai === 1 || ai === 3) ? 'none' : '4 4'}
        opacity="0.82"
      />
      {#if step < 3 || ai === 1 || ai === 2}
        <path
          d="M 674 {118 + ai * 26} C 712 {118 + ai * 26}, 726 {step >= 3 ? 158 : app.cy}, 768 {step >= 3 ? 158 : app.cy}"
          fill="none"
          stroke={poolActive > 0.25 ? '#0669fd' : '#a8bad0'}
          stroke-width={poolActive > 0.25 ? 2 : 1.35}
          opacity={step >= 3 ? 0.9 : 0.7}
        />
      {/if}

      {@const u = (elapsed * 0.68 + ai * 0.27) % 1}
      {#if cacheActive > 0.35 && (ai === 1 || ai === 3)}
        {@const bounceU = u < 0.5 ? u * 2 : (1 - u) * 2}
        <circle
          cx={lerp(318, 412, bounceU)}
          cy={lerp(app.cy, 118 + ai * 26, bounceU)}
          r="3.4"
          fill={u < 0.5 ? '#0669fd' : '#197a58'}
        />
      {:else}
        <circle
          cx={lerp(318, 766, u)}
          cy={u < 0.3 ? lerp(app.cy, 158, u / 0.3) : 158 + (ai - 1.5) * (poolActive > 0.3 ? 3 : 20)}
          r="3.2"
          fill="#0669fd"
          opacity={Math.sin(u * Math.PI)}
        />
      {/if}
    {/if}
  {/each}

  <!-- Step 0 Clean Center Direct-Traffic Indicator (replaces broken semi-transparent ghost!) -->
  {#if proxyIn < 0.08}
    <g transform="translate(466, 140)" filter="url(#db-shadow)">
      <rect x="0" y="0" width="156" height="36" rx="18" fill="#ffffff" stroke="#dce5f0" stroke-width="1.1" />
      <circle cx="18" cy="18" r="3" fill="#c2415c" />
      <text x="29" y="21.5" class="db-pill-label">480 direct sockets</text>
    </g>
  {/if}

  <!-- LEFT: Neutral Architectural App Workloads Container (Aligns 1:1 with Before!) -->
  <g transform="translate(40, 32)" filter="url(#db-shadow)">
    <rect x="0" y="0" width="276" height="252" rx="16" fill="#ffffff" stroke="#dde5ef" stroke-width="1.1" />
    <text x="20" y="30" class="db-card-title">App workloads</text>
    <circle cx="256" cy="26" r="3.2" fill="#83b49d" />
    <line x1="18" y1="44" x2="258" y2="44" stroke="#ebf0f6" />

    {#each APPS as app, ai}
      {@const isCached = cacheActive > 0.35 && (ai === 1 || ai === 3)}
      <g transform="translate(18, {58 + ai * 44})">
        <rect
          x="0"
          y="0"
          width="240"
          height="34"
          rx="8"
          fill={isCached ? '#edf7f2' : '#f4f7fc'}
          stroke={isCached ? 'rgba(25, 122, 88, 0.28)' : '#e4ecf5'}
          stroke-width="1"
        />
        <circle cx="13" cy="17" r="2.8" fill={isCached ? '#197a58' : '#0669fd'} />
        <text x="24" y="20.5" class="db-app-name">{app.name}</text>
        <text x="228" y="20.5" text-anchor="end" class="db-mono-sub tabular-nums" fill={isCached ? '#197a58' : '#64748b'}>
          {isCached ? '0.4 ms hit' : '120 conns'}
        </text>
      </g>
    {/each}
  </g>

  <!-- CENTER: Cast AI Database Optimizer Inline Proxy (Smooth reveal Steps 1..3) -->
  {#if proxyIn > 0.05}
    <g
      transform="translate(414, {32 + (1 - proxyIn) * 14})"
      opacity={proxyIn}
      filter="url(#db-shadow)"
      class="db-interactive"
      role="presentation"
      onmouseenter={() => (hoveredZone = 'proxy')}
      onmouseleave={() => (hoveredZone = null)}
    >
      <rect
        x="0"
        y="0"
        width="260"
        height="252"
        rx="16"
        fill="#ffffff"
        stroke={hoveredZone === 'proxy' ? '#0669fd' : '#d2dfef'}
        stroke-width={hoveredZone === 'proxy' ? 1.4 : 1.15}
      />
      <text x="18" y="30" class="db-card-title">Database Optimizer</text>
      <circle cx="242" cy="26" r="3.2" fill="#0669fd" />
      <line x1="16" y1="44" x2="244" y2="44" stroke="#ebf0f6" />

      <!-- Sub-Organ 1: In-Memory Query Cache -->
      <g transform="translate(16, 56)">
        <rect
          x="0"
          y="0"
          width="228"
          height="84"
          rx="10"
          fill={cacheActive > 0.3 ? '#edf7f2' : '#f4f7fb'}
          stroke={cacheActive > 0.3 ? 'rgba(25, 122, 88, 0.32)' : '#e4ecf5'}
          stroke-width="1"
        />
        <text x="12" y="21" class="db-subhead">In-memory query cache</text>
        <text x="216" y="21" text-anchor="end" class="db-mono-sub tabular-nums" fill={cacheActive > 0.3 ? '#197a58' : '#64748b'}>
          {cacheActive > 0.3 ? '74% hit' : 'Inspecting'}
        </text>
        {#each Array.from({ length: 12 }) as _, ci}
          {@const hot = cacheActive > 0.3 && ((ci + Math.floor(elapsed * 3.2)) % 4 !== 0)}
          <rect
            x={12 + (ci % 6) * 34}
            y={33 + Math.floor(ci / 6) * 21}
            width="28"
            height="14"
            rx="3.2"
            fill={hot ? '#197a58' : '#dce6f2'}
            opacity={hot ? 0.65 : 0.6}
          />
        {/each}
      </g>

      <!-- Sub-Organ 2: Connection Multiplexer Funnel -->
      <g transform="translate(16, 152)">
        <rect
          x="0"
          y="0"
          width="228"
          height="84"
          rx="10"
          fill={poolActive > 0.3 ? '#eef5ff' : '#f4f7fb'}
          stroke={poolActive > 0.3 ? 'rgba(6, 105, 253, 0.28)' : '#e4ecf5'}
          stroke-width="1"
        />
        <text x="12" y="21" class="db-subhead">Connection pooler</text>
        <text x="216" y="21" text-anchor="end" class="db-mono-sub tabular-nums" fill={poolActive > 0.3 ? '#0669fd' : '#64748b'}>
          {poolActive > 0.3 ? '12:1 pool' : 'Pass-through'}
        </text>
        <path
          d="M 14 35 L 106 46 L 212 46 L 212 62 L 106 62 L 14 73 Z"
          fill={poolActive > 0.3 ? 'rgba(6, 105, 253, 0.12)' : 'rgba(148, 163, 184, 0.12)'}
          stroke={poolActive > 0.3 ? 'rgba(6, 105, 253, 0.45)' : '#cbd5e1'}
          stroke-width="1.05"
        />
        <text x="24" y="57.5" class="db-mono-sub tabular-nums">480</text>
        <text x="204" y="57.5" text-anchor="end" class="db-mono-sub tabular-nums" fill={poolActive > 0.3 ? '#0669fd' : '#64748b'}>
          {dbConns}
        </text>
      </g>
    </g>
  {/if}

  <!-- RIGHT: Primary Database (Tactile Connection-Slot Matrix + Precision CPU Ring Gauge) -->
  <g
    transform="translate(768, 32)"
    filter="url(#db-shadow)"
    class="db-interactive"
    role="presentation"
    onmouseenter={() => (hoveredZone = 'db')}
    onmouseleave={() => (hoveredZone = null)}
  >
    <rect
      x="0"
      y="0"
      width="280"
      height="252"
      rx="16"
      fill="#ffffff"
      stroke={hoveredZone === 'db' ? '#0669fd' : '#dde5ef'}
      stroke-width={hoveredZone === 'db' ? 1.4 : 1.1}
    />
    <text x="20" y="30" class="db-card-title">Primary database</text>
    <circle cx="260" cy="26" r="3.4" fill={step === 0 ? '#c2415c' : dbCpu < 40 ? '#197a58' : '#c59457'} />
    <line x1="18" y1="44" x2="262" y2="44" stroke="#ebf0f6" />

    <!-- Top Organ: CPU Ring Gauge + Clean Readout -->
    <g transform="translate(20, 56)">
      <rect x="0" y="0" width="240" height="76" rx="10" fill="#f4f7fb" stroke="#e4ecf5" />
      <g transform="translate(42, 38)">
        <circle cx="0" cy="0" r="24" fill="none" stroke="#e1e9f3" stroke-width="5" />
        <circle
          cx="0"
          cy="0"
          r="24"
          fill="none"
          stroke={step === 0 ? '#c2415c' : dbCpu < 40 ? '#197a58' : '#0669fd'}
          stroke-width="5"
          stroke-linecap="round"
          stroke-dasharray={RING_C}
          stroke-dashoffset={ringOffset}
          transform="rotate(-90)"
        />
        <text x="0" y="4.5" text-anchor="middle" class="db-ring-val tabular-nums">{dbCpu}%</text>
      </g>
      <text x="84" y="31" class="db-subhead">Database CPU load</text>
      <text x="84" y="49" class="db-foot-sub" fill={step === 0 ? '#c2415c' : dbCpu < 40 ? '#197a58' : '#5f6d77'}>
        {dbCpu < 40 ? '62% headroom reclaimed' : step === 0 ? 'Saturated by repeat reads' : 'Read pressure dropping'}
      </text>
    </g>

    <!-- Bottom Organ: Active Socket Matrix (24 visual slots: 480 dense -> 40 calm pooled!) -->
    <g transform="translate(20, 144)">
      <rect x="0" y="0" width="240" height="90" rx="10" fill="#f4f7fb" stroke="#e4ecf5" />
      <text x="12" y="21" class="db-subhead">Active sockets</text>
      <text x="228" y="21" text-anchor="end" class="db-mono-sub tabular-nums" fill={poolActive > 0.3 ? '#0669fd' : '#071a31'}>
        {dbConns} open
      </text>
      {#each Array.from({ length: 24 }) as _, si}
        {@const isOpen = si < activeSocketDots}
        <rect
          x={12 + (si % 8) * 27.5}
          y={32 + Math.floor(si / 8) * 17}
          width="21"
          height="11"
          rx="3"
          fill={isOpen ? (step === 0 ? '#c2415c' : '#0669fd') : '#e2e9f2'}
          opacity={isOpen ? (step === 0 ? 0.7 : 0.8) : 0.65}
        />
      {/each}
    </g>
  </g>

  <!-- Hover Inspection Pill -->
  {#if hoveredZone}
    <g transform="translate({hoveredZone === 'proxy' ? 404 : 760}, 6)" pointer-events="none" filter="url(#db-shadow)">
      <rect x="0" y="0" width="286" height="26" rx="8" fill="#071a31" />
      <circle cx="13" cy="13" r="2.8" fill="#34d399" />
      <text x="23" y="16.5" class="db-tooltip">
        {hoveredZone === 'proxy'
          ? 'Transparent proxy · 0 app changes · 74% cache hits'
          : 'PostgreSQL primary · 480 → 40 warm pooled conns'}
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

  .db-interactive {
    cursor: pointer;
  }

  .db-card-title {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 600;
    fill: #071a31;
    letter-spacing: -0.01em;
  }

  .db-app-name {
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 500;
    fill: #071a31;
  }

  .db-subhead {
    font-family: var(--font-body);
    font-size: 11.5px;
    font-weight: 600;
    fill: #071a31;
  }

  .db-foot-sub {
    font-family: var(--font-body);
    font-size: 11px;
  }

  .db-mono-sub {
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 500;
  }

  .db-pill-label {
    font-family: var(--font-body);
    font-size: 11.5px;
    font-weight: 500;
    fill: #334155;
  }

  .db-ring-val {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    fill: #071a31;
  }

  .db-tooltip {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 500;
    fill: #fbfcfe;
  }
</style>
