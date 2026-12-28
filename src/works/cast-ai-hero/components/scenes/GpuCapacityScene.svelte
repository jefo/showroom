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

  interface CloudSpec {
    id: 'aws' | 'gcp' | 'azure';
    name: string;
    region: string;
    inspect: string;
    y: number;
    cy: number;
    blades: ('occupied' | 'available' | 'unavailable')[];
  }

  const CLOUDS: CloudSpec[] = [
    {
      id: 'aws',
      name: 'AWS',
      region: 'us-east-1',
      inspect: 'AWS us-east-1 · 3/3 H100 blades occupied',
      y: 26,
      cy: 66,
      blades: ['occupied', 'occupied', 'occupied'],
    },
    {
      id: 'gcp',
      name: 'GCP',
      region: 'us-central1',
      inspect: 'GCP us-central1 · 2× H100 available · matched',
      y: 118,
      cy: 158,
      blades: ['occupied', 'available', 'available'],
    },
    {
      id: 'azure',
      name: 'Azure',
      region: 'eastus',
      inspect: 'Azure eastus · no H100 capacity available',
      y: 210,
      cy: 250,
      blades: ['unavailable', 'unavailable', 'unavailable'],
    },
  ];

  const probeU = $derived(step === 1 ? easeOut(clamp(stepProgress / 0.28, 0, 1)) : step >= 2 ? 1 : 0);
  const gcpLocked = $derived(step === 1 ? easeOut(clamp((stepProgress - 0.2) / 0.18, 0, 1)) : step >= 2 ? 1 : 0);
  const bridgeActive = $derived(step < 2 ? 0 : step >= 3 ? 1 : easeInOut(clamp(stepProgress / 0.24, 0, 1)));
  const clusterOnline = $derived(step < 2 ? 0 : step >= 3 ? 1 : easeOut(clamp((stepProgress - 0.12) / 0.22, 0, 1)));
  const recedeOthers = $derived(step === 3 ? easeInOut(clamp(stepProgress / 0.24, 0, 1)) : 0);

  const fiberPulseA = $derived((elapsed * 0.65) % 1);
  const fiberPulseB = $derived((elapsed * 0.65 + 0.5) % 1);
  const tokenHead = $derived((elapsed * (clusterOnline > 0.25 ? 4.8 : 0.4)) % 13);
  const TOKEN_ROWS = [
    [0.25, 0.2, 0.34],
    [0.22, 0.36, 0.24],
    [0.3, 0.22, 0.3],
  ];

  let hoveredCloud = $state<CloudSpec | null>(null);
</script>

<svg viewBox="0 0 1088 316" class="arch-svg" role="img" aria-label="Cast AI OMNI GPU capacity multi-cloud explainer">
  <defs>
    <pattern id="omni-dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="11" cy="11" r="0.75" fill="#9fb2c8" opacity="0.28" />
    </pattern>
    <filter id="omni-shadow" x="-8%" y="-8%" width="116%" height="122%">
      <feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#071a31" flood-opacity="0.055" />
    </filter>
    <linearGradient id="omni-fiber" gradientUnits="userSpaceOnUse" x1="344" y1="158" x2="724" y2="158">
      <stop offset="0%" stop-color="#197a58" />
      <stop offset="50%" stop-color="#0669fd" />
      <stop offset="100%" stop-color="#197a58" />
    </linearGradient>
  </defs>

  <rect x="0" y="0" width="1088" height="316" fill="#f7f9fc" />
  <rect x="0" y="0" width="1088" height="316" fill="url(#omni-dots)" />

  <!-- Optical Fiber Trunks: Cluster <-> OMNI <-> Clouds -->
  <line
    x1="344"
    y1="158"
    x2="474"
    y2="158"
    stroke={bridgeActive > 0.1 ? 'url(#omni-fiber)' : probeU > 0.05 ? '#0669fd' : '#cdd8e6'}
    stroke-width={bridgeActive > 0.1 ? 2.4 : 1.4}
    stroke-dasharray={bridgeActive > 0.1 ? 'none' : '4 4'}
  />

  {#each CLOUDS as cloud}
    {@const isGcp = cloud.id === 'gcp'}
    {@const op = isGcp ? 1 : 1 - recedeOthers * 0.68}
    <path
      d="M 586 158 C 646 158, 662 {cloud.cy}, 724 {cloud.cy}"
      fill="none"
      stroke={isGcp && bridgeActive > 0.1
        ? 'url(#omni-fiber)'
        : isGcp && probeU > 0.3
          ? '#0669fd'
          : '#cdd8e6'}
      stroke-width={isGcp && bridgeActive > 0.1 ? 2.4 : 1.3}
      stroke-dasharray={isGcp && bridgeActive > 0.1 ? 'none' : '4 4'}
      opacity={op}
    />
  {/each}

  <!-- Probe Dots (Step 1) -->
  {#if step === 1 && probeU > 0.05 && probeU < 0.96}
    {#each CLOUDS as cloud}
      {@const t = clamp(probeU, 0, 1)}
      <circle
        cx={586 + t * (724 - 586)}
        cy={158 + t * (cloud.cy - 158)}
        r="3.8"
        fill={cloud.id === 'gcp' ? '#0669fd' : '#94a3b8'}
      />
    {/each}
  {/if}

  <!-- Live Data Pulses on Active Fabric -->
  {#if bridgeActive > 0.2}
    {#each [fiberPulseA, fiberPulseB] as u}
      <circle cx={724 - u * (724 - 586)} cy="158" r="3.4" fill="#197a58" opacity={bridgeActive} />
      <circle cx={474 - u * (474 - 344)} cy="158" r="3.4" fill="#0669fd" opacity={bridgeActive} />
    {/each}
  {/if}

  <!-- LEFT: Neutral Architectural Cluster Card (Top Header!) -->
  <g transform="translate(36, 26)" filter="url(#omni-shadow)">
    <rect x="0" y="0" width="308" height="264" rx="16" fill="#ffffff" stroke="#dde5ef" stroke-width="1.1" />
    <circle cx="308" cy="132" r="4.5" fill={clusterOnline > 0.25 ? '#197a58' : '#0669fd'} stroke="#ffffff" stroke-width="1.8" />

    <!-- Top Native Header -->
    <text x="18" y="29" class="omni-card-title">Your cluster</text>
    <text x="278" y="28.5" text-anchor="end" class="omni-sub">
      {clusterOnline > 0.25 ? '2 remote GPUs' : '0 local GPUs'}
    </text>
    <circle cx="290" cy="24.5" r="3.2" fill={clusterOnline > 0.25 ? '#197a58' : '#c59457'} />

    <!-- Recessed Interior Well -->
    <rect x="14" y="42" width="280" height="208" rx="10" fill="#f4f7fb" stroke="#e5ecf4" />

    <!-- AI Workload Module -->
    <g transform="translate(22, 50)">
      <rect
        x="0"
        y="0"
        width="264"
        height="112"
        rx="9"
        fill="#ffffff"
        stroke={clusterOnline > 0.25 ? 'rgba(6, 105, 253, 0.28)' : 'rgba(180, 123, 56, 0.35)'}
        stroke-width="1.05"
      />
      <rect x="2" y="2" width="260" height="108" rx="7.5" fill={clusterOnline > 0.25 ? '#eef5ff' : '#faf6f0'} opacity="0.55" />
      <text x="12" y="20" class="omni-subhead">AI inference workload</text>
      <text x="242" y="20" text-anchor="end" class="omni-status" fill={clusterOnline > 0.25 ? '#197a58' : '#a16b2f'}>
        {clusterOnline > 0.25 ? 'Running' : 'Pending'}
      </text>
      <circle cx="252" cy="16.5" r="2.8" fill={clusterOnline > 0.25 ? '#197a58' : '#c59457'} />

      {#each TOKEN_ROWS as row, ri}
        {#each row as frac, ci}
          {@const idx = ri * 3 + ci}
          {@const px = 12 + row.slice(0, ci).reduce((a, b) => a + b, 0) * 230 + ci * 5}
          {@const pw = frac * 224}
          {@const dist = tokenHead - idx}
          {@const lit = clusterOnline > 0.25 && dist >= 0}
          {@const isHead = clusterOnline > 0.25 && dist >= 0 && dist < 1.1}
          <rect
            x={px}
            y={34 + ri * 23}
            width={pw}
            height="12"
            rx="3"
            fill={isHead ? '#197a58' : lit ? '#0669fd' : '#dce5f0'}
            opacity={clusterOnline > 0.25 ? (isHead ? 0.92 : lit ? 0.72 : 0.38) : 0.65}
          />
        {/each}
      {/each}
    </g>

    <!-- Bottom Remote GPU Attachment Rail -->
    <g transform="translate(22, 172)">
      <rect
        x="0"
        y="0"
        width="264"
        height="68"
        rx="9"
        fill={clusterOnline > 0.25 ? '#edf7f2' : '#ffffff'}
        stroke={clusterOnline > 0.25 ? 'rgba(25, 122, 88, 0.35)' : '#d6e0ec'}
        stroke-width="1.05"
        stroke-dasharray={clusterOnline > 0.25 ? 'none' : '4 3'}
      />
      <text x="12" y="30" class="omni-subhead" fill={clusterOnline > 0.25 ? '#16654a' : '#475569'}>
        {clusterOnline > 0.25 ? 'GCP GPUs' : 'GPU capacity'}
      </text>
      <text x="12" y="46" class="omni-sub">
        {clusterOnline > 0.25 ? 'Attached via OMNI' : 'Waiting for match'}
      </text>

      {#each [0, 1] as si}
        <g transform="translate({136 + si * 60}, 15)">
          <rect
            x="0"
            y="0"
            width="52"
            height="38"
            rx="6"
            fill="#ffffff"
            stroke={clusterOnline > 0.25 ? 'rgba(25, 122, 88, 0.42)' : '#d6e0ec'}
            stroke-width="1"
          />
          {#each Array.from({ length: 6 }) as _, ci}
            <rect
              x={6 + (ci % 3) * 14}
              y={7 + Math.floor(ci / 3) * 13}
              width="10"
              height="9.5"
              rx="1.8"
              fill={clusterOnline > 0.25 ? '#197a58' : '#cbd5e1'}
              opacity={clusterOnline > 0.25 ? 0.38 + ((ci + Math.floor(elapsed * 3.5)) % 3) * 0.22 : 0.42}
            />
          {/each}
        </g>
      {/each}
    </g>
  </g>

  <!-- CENTER: Clean Neutral OMNI Optical Router Core -->
  <g transform="translate(530, 158)" filter="url(#omni-shadow)">
    <rect x="-56" y="-56" width="112" height="112" rx="22" fill="#ffffff" stroke="#dde5ef" stroke-width="1.15" />
    <circle
      cx="0"
      cy="0"
      r="41"
      fill="none"
      stroke={bridgeActive > 0.15 ? '#197a58' : '#0669fd'}
      stroke-width="1.15"
      stroke-dasharray="4 4"
      opacity={0.28 + Math.max(probeU, bridgeActive) * 0.5}
      transform="rotate({(elapsed * 22) % 360})"
    />
    <polygon
      points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15"
      fill={bridgeActive > 0.15 ? '#eaf6f0' : '#eef5ff'}
      stroke={bridgeActive > 0.15 ? '#197a58' : '#0669fd'}
      stroke-opacity="0.45"
      stroke-width="1.2"
    />
    <text x="0" y="5" text-anchor="middle" class="omni-core-text">OMNI</text>
    <circle cx="-56" cy="0" r="4.5" fill={bridgeActive > 0.15 ? '#197a58' : '#0669fd'} stroke="#ffffff" stroke-width="1.8" />
    <circle cx="56" cy="0" r="4.5" fill={bridgeActive > 0.15 ? '#197a58' : '#0669fd'} stroke="#ffffff" stroke-width="1.8" />
  </g>

  <!-- RIGHT: 3 Neutral Architectural Cloud Pool Cards -->
  {#each CLOUDS as cloud}
    {@const isGcp = cloud.id === 'gcp'}
    {@const op = isGcp ? 1 : 1 - recedeOthers * 0.68}
    {@const locked = isGcp && gcpLocked > 0.25}
    {@const isHov = hoveredCloud?.id === cloud.id}
    <g
      transform="translate(724, {cloud.y})"
      opacity={op}
      filter={isGcp || isHov ? 'url(#omni-shadow)' : undefined}
      class="omni-cloud"
      role="presentation"
      onmouseenter={() => (hoveredCloud = cloud)}
      onmouseleave={() => (hoveredCloud = null)}
    >
      <rect
        x="0"
        y="0"
        width="328"
        height="80"
        rx="14"
        fill="#ffffff"
        stroke={isHov ? '#0669fd' : locked ? 'rgba(25, 122, 88, 0.38)' : '#dde5ef'}
        stroke-width={isHov ? 1.4 : 1.1}
      />
      <circle
        cx="0"
        cy="40"
        r="4.5"
        fill={locked ? '#197a58' : cloud.id === 'aws' ? '#c59457' : '#cbd5e1'}
        stroke="#ffffff"
        stroke-width="1.8"
      />

      <text x="18" y="34" class="omni-card-title">{cloud.name}</text>
      <text x="18" y="52" class="omni-sub" fill={locked ? '#197a58' : '#64748b'}>
        {#if cloud.id === 'aws'}
          3/3 occupied
        {:else if cloud.id === 'gcp'}
          {locked ? '2 GPUs matched' : '2 open blades'}
        {:else}
          No capacity
        {/if}
      </text>

      <!-- 3 Clean GPU Blades -->
      {#each cloud.blades as bState, bi}
        {@const isAvail = bState === 'available'}
        {@const isOcc = bState === 'occupied'}
        <g transform="translate({136 + bi * 59}, 18)">
          <rect
            x="0"
            y="0"
            width="51"
            height="44"
            rx="6"
            fill={isAvail
              ? locked ? '#eaf6f0' : '#eef5ff'
              : isOcc
                ? '#faf6f0'
                : '#f3f6fa'}
            stroke={isAvail
              ? locked ? 'rgba(25, 122, 88, 0.45)' : 'rgba(6, 105, 253, 0.38)'
              : isOcc
                ? 'rgba(180, 123, 56, 0.35)'
                : '#dfe6ef'}
            stroke-width="1"
          />
          {#each Array.from({ length: 6 }) as _, ci}
            <rect
              x={6 + (ci % 3) * 13.5}
              y={8 + Math.floor(ci / 3) * 14}
              width="9.5"
              height="10"
              rx="1.8"
              fill={isAvail
                ? locked ? '#197a58' : '#0669fd'
                : isOcc
                  ? '#c59457'
                  : '#cbd5e1'}
              opacity={isAvail
                ? locked
                  ? 0.48 + ((ci + Math.floor(elapsed * 3.5)) % 3) * 0.2
                  : 0.45
                : isOcc
                  ? 0.38
                  : 0.45}
            />
          {/each}
        </g>
      {/each}
    </g>
  {/each}

  <!-- Hover Inspection Pill -->
  {#if hoveredCloud}
    {@const tipW = 282}
    <g transform="translate(744, {Math.max(8, hoveredCloud.y - 34)})" pointer-events="none" filter="url(#omni-shadow)">
      <rect x="0" y="0" width={tipW} height="28" rx="8" fill="#071a31" />
      <circle cx="13" cy="14" r="2.8" fill={hoveredCloud.id === 'gcp' ? '#34d399' : '#94a3b8'} />
      <text x="23" y="17.5" class="omni-tooltip">{hoveredCloud.inspect}</text>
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

  .omni-cloud {
    cursor: pointer;
  }

  .omni-card-title {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 600;
    fill: #071a31;
    letter-spacing: -0.01em;
  }

  .omni-subhead {
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    fill: #071a31;
  }

  .omni-status {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 500;
  }

  .omni-sub {
    font-family: var(--font-body);
    font-size: 11px;
    fill: #64748b;
  }

  .omni-core-text {
    font-family: var(--font-display);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.12em;
    fill: #071a31;
  }

  .omni-tooltip {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 500;
    fill: #fbfcfe;
  }
</style>
