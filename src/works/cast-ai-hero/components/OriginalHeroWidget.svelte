<script lang="ts">
  import type { ScenarioId, ScenarioSpec } from '../data/scenarios';

  interface Props {
    scenario: ScenarioSpec;
    step: number; // 0..3
  }

  let { scenario, step }: Props = $props();

  const currentStep = $derived(scenario.steps[step]);
  const scenarioId = $derived<ScenarioId>(scenario.id);

  // Faithful flat workload layout mirroring live cast.ai SVG, aligned 1:1 to After bay geometry (1088x316)
  interface OrigPod {
    id: string;
    label: string;
    startNode: number;
    startRow: number;
    endNode: number;
    endRow: number;
  }

  const ORIG_PODS: OrigPod[] = [
    { id: 'api', label: 'API service', startNode: 0, startRow: 0, endNode: 0, endRow: 0 },
    { id: 'worker', label: 'Worker', startNode: 0, startRow: 1, endNode: 0, endRow: 1 },
    { id: 'inference', label: 'Inference', startNode: 1, startRow: 0, endNode: 1, endRow: 1 },
    { id: 'batch', label: 'Batch', startNode: 1, startRow: 1, endNode: 1, endRow: 2 },
    { id: 'queue', label: 'Queue', startNode: 2, startRow: 0, endNode: 0, endRow: 2 },
    { id: 'scheduler', label: 'Scheduler', startNode: 3, startRow: 0, endNode: 1, endRow: 0 },
  ];

  const NODE_X = [18, 286, 554, 822];
  const NODE_W = 246;

  function podCoords(p: OrigPod, st: number) {
    const consolidated = st >= 2;
    const nodeIdx = consolidated ? p.endNode : p.startNode;
    const rowIdx = consolidated ? p.endRow : p.startRow;
    const x = NODE_X[nodeIdx] + 18;
    const reqH = st >= 1 ? 48 : 92;
    const y = consolidated ? 82 + rowIdx * 62 : 82 + rowIdx * 106;
    return { x, y, reqH, w: NODE_W - 36 };
  }
</script>

<div class="orig-stage-wrap">
  <div class="orig-canvas-shell">
    {#if scenarioId === 'workloads'}
      <svg viewBox="0 0 1088 316" class="orig-svg" role="img" aria-label="Original Cast AI workloads diagram">
        <defs>
          <filter id="orig-card-shadow" x="-4%" y="-4%" width="108%" height="112%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#071a31" flood-opacity="0.05" />
          </filter>
        </defs>

        <!-- 4 Node Cards (exact same 246x286 box coordinates as After bays for seamless split curtain!) -->
        {#each [0, 1, 2, 3] as ni}
          {@const faded = step === 3 && ni >= 2}
          <g class="orig-node-g" style="opacity: {faded ? 0.14 : 1}; transition: opacity 550ms ease;">
            <rect
              x={NODE_X[ni]}
              y="14"
              width={NODE_W}
              height="286"
              rx="16"
              fill="#ffffff"
              stroke="#e5eaf0"
              stroke-width="1.2"
              filter="url(#orig-card-shadow)"
            />
            <text x={NODE_X[ni] + 22} y="44" class="orig-node-title">Node 0{ni + 1}</text>
            <circle
              cx={NODE_X[ni] + NODE_W - 22}
              cy="40"
              r="3.2"
              fill={faded ? '#cbd5e1' : '#83b49d'}
            />
            <line
              x1={NODE_X[ni] + 20}
              y1="62"
              x2={NODE_X[ni] + NODE_W - 20}
              y2="62"
              stroke="#e5eaf0"
              stroke-width="1"
            />
          </g>
        {/each}

        <!-- 6 Flat Dashed Request + Pale Blue Used Workload Bars -->
        {#each ORIG_PODS as pod (pod.id)}
          {@const c = podCoords(pod, step)}
          <g
            style="transform: translate({c.x}px, {c.y}px); transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);"
          >
            <!-- Dashed outer request container -->
            <rect
              x="0"
              y="0"
              width={c.w}
              height={c.reqH}
              rx="10"
              fill="rgba(217, 234, 255, 0.25)"
              stroke="#91b8e8"
              stroke-width="1.2"
              stroke-dasharray="4 3"
              style="transition: height 500ms ease;"
            />
            <!-- Solid pale-blue used bar -->
            <rect x="6" y="7" width={c.w - 12} height="32" rx="7" fill="#d9eaff" />
            <!-- 4-square workload icon -->
            <g transform="translate(17, 17)" stroke="#4f74a8" stroke-width="1.2" fill="none">
              <rect x="0" y="0" width="4.5" height="4.5" rx="0.8" />
              <rect x="6.5" y="0" width="4.5" height="4.5" rx="0.8" />
              <rect x="0" y="6.5" width="4.5" height="4.5" rx="0.8" />
              <rect x="6.5" y="6.5" width="4.5" height="4.5" rx="0.8" />
            </g>
            <text x="36" y="27.5" class="orig-pod-label">{pod.label}</text>
          </g>
        {/each}
      </svg>

    {:else if scenarioId === 'gpu-sharing'}
      <svg viewBox="0 0 1088 316" class="orig-svg" role="img" aria-label="Original Cast AI GPU sharing diagram">
        {#each [0, 1, 2] as gi}
          {@const gx = 28 + gi * 353}
          {@const retired = step === 3 && gi > 0}
          <g style="opacity: {retired ? 0.14 : 1}; transition: opacity 550ms ease;">
            <rect
              x={gx}
              y="34"
              width="326"
              height="246"
              rx="16"
              fill="#ffffff"
              stroke="#e5eaf0"
              stroke-width="1.2"
            />
            <text x={gx + 18} y="63" class="orig-node-title">GPU 0{gi + 1}</text>
            <circle cx={gx + 310} cy="58.5" r="3.2" fill={retired ? '#cbd5e1' : '#83b49d'} />
            <line x1={gx + 16} y1="78" x2={gx + 310} y2="78" stroke="#e5eaf0" stroke-width="1" />
            <!-- Dashed whole-GPU allocation outline -->
            <rect
              x={gx + 16}
              y="90"
              width="294"
              height="174"
              rx="10"
              fill="rgba(217, 234, 255, 0.22)"
              stroke="#91b8e8"
              stroke-dasharray="4 3"
            />
          </g>
        {/each}

        <!-- Model A (LLM) -->
        <g style="transform: translate(54px, 100px);">
          <rect
            x="0"
            y="0"
            width="274"
            height={step >= 1 ? 46 : 154}
            rx="8"
            fill="#d9eaff"
            style="transition: height 500ms ease;"
          />
          <text x="16" y="28" class="orig-pod-label">LLM model</text>
        </g>

        <!-- Model B (Vision) -->
        <g
          style="transform: translate({step >= 2 ? 54 : 407}px, {step >= 2 ? 152 : 100}px); transition: transform 620ms ease;"
        >
          <rect
            x="0"
            y="0"
            width="274"
            height={step >= 1 ? 46 : 154}
            rx="8"
            fill="#d9eaff"
            style="transition: height 500ms ease;"
          />
          <text x="16" y="28" class="orig-pod-label">Vision model</text>
        </g>

        <!-- Model C (Embed) -->
        <g
          style="transform: translate({step >= 2 ? 54 : 760}px, {step >= 2 ? 204 : 100}px); transition: transform 620ms ease;"
        >
          <rect
            x="0"
            y="0"
            width="274"
            height={step >= 1 ? 46 : 154}
            rx="8"
            fill="#d9eaff"
            style="transition: height 500ms ease;"
          />
          <text x="16" y="28" class="orig-pod-label">Embedding model</text>
        </g>
      </svg>

    {:else if scenarioId === 'gpu-capacity'}
      <svg viewBox="0 0 1088 316" class="orig-svg" role="img" aria-label="Original Cast AI GPU capacity diagram">
        <!-- Left Cluster Box (1:1 aligned with After cluster card) -->
        <rect x="36" y="26" width="308" height="264" rx="16" fill="#ffffff" stroke="#e5eaf0" stroke-width="1.2" />
        <text x="54" y="55" class="orig-node-title">Your cluster</text>
        <line x1="52" y1="68" x2="328" y2="68" stroke="#e5eaf0" />
        <rect x="58" y="88" width="264" height="72" rx="10" fill="#d9eaff" />
        <text x="74" y="129" class="orig-pod-label">AI Inference Workload</text>
        <rect
          x="58"
          y="176"
          width="264"
          height="74"
          rx="10"
          fill={step >= 2 ? '#e2f2e9' : 'rgba(217, 234, 255, 0.24)'}
          stroke={step >= 2 ? '#237559' : '#91b8e8'}
          stroke-dasharray={step >= 2 ? 'none' : '4 3'}
        />
        <text x="74" y="218" class="orig-pod-label">
          {step >= 2 ? 'Remote GPUs attached (GCP)' : 'Waiting for GPU capacity'}
        </text>

        <!-- Simple Flat Connectors -->
        {#each [66, 158, 250] as cy, idx}
          {@const matched = idx === 1 && step >= 1}
          <line
            x1="344"
            y1="158"
            x2="724"
            y2={cy}
            stroke={matched ? '#0669fd' : '#d8e1ec'}
            stroke-width={matched ? 2 : 1.3}
            stroke-dasharray={matched && step >= 2 ? 'none' : '5 5'}
            style="transition: stroke 400ms ease;"
          />
        {/each}

        <!-- Center Static Label Box (aligned to OMNI center 530, 158) -->
        <rect x="474" y="102" width="112" height="112" rx="22" fill="#f1f4f8" stroke="#dce4ed" />
        <text x="530" y="163" text-anchor="middle" class="orig-node-title">OMNI</text>

        <!-- Right 3 Cloud Boxes (1:1 aligned with After cloud pool cards) -->
        {#each [{ name: 'AWS', status: 'Unavailable', y: 26 }, { name: 'GCP', status: step >= 1 ? 'Matched · 2 GPUs' : 'Available', y: 118 }, { name: 'Azure', status: 'Unavailable', y: 210 }] as cloud, idx}
          {@const active = idx === 1 && step >= 1}
          {@const dimmed = step === 3 && idx !== 1}
          <g style="opacity: {dimmed ? 0.25 : 1}; transition: opacity 450ms ease;">
            <rect
              x="724"
              y={cloud.y}
              width="328"
              height="80"
              rx="14"
              fill={active ? '#eef6ff' : '#ffffff'}
              stroke={active ? '#0669fd' : '#e5eaf0'}
              stroke-width={active ? 1.5 : 1.2}
            />
            <text x="744" y={cloud.y + 45} class="orig-node-title">{cloud.name}</text>
            <rect
              x="882"
              y={cloud.y + 26}
              width="150"
              height="28"
              rx="14"
              fill={active ? '#e2f2e9' : '#f1f4f8'}
            />
            <text
              x="957"
              y={cloud.y + 44}
              text-anchor="middle"
              class="orig-pill-text"
              fill={active ? '#237559' : '#5f6d77'}
            >
              {cloud.status}
            </text>
          </g>
        {/each}
      </svg>

    {:else if scenarioId === 'storage'}
      <svg viewBox="0 0 1088 316" class="orig-svg" role="img" aria-label="Original Cast AI storage diagram">
        <!-- Left Flat Capacity Box (1:1 aligned with After Volume Capacity card) -->
        <rect x="42" y="26" width="474" height="264" rx="16" fill="#ffffff" stroke="#e5eaf0" stroke-width="1.2" />
        <text x="64" y="57" class="orig-node-title">Volume capacity</text>
        <text x="492" y="57" text-anchor="end" class="orig-muted-label">
          {step >= 1 ? '144 GiB provisioned' : '100 GiB fixed'}
        </text>
        <line x1="64" y1="74" x2="492" y2="74" stroke="#e5eaf0" />
        <rect x="66" y="102" width="426" height="140" rx="10" fill="#f6f8fb" stroke="#dce4ed" stroke-dasharray="4 3" />
        <rect
          x="66"
          y="102"
          width={step >= 1 ? 286 : 416}
          height="140"
          rx="10"
          fill={step === 0 ? '#fde8e8' : '#d9eaff'}
          style="transition: width 550ms ease, fill 400ms ease;"
        />
        <text x="86" y="176" class="orig-pod-label">
          {step === 0 ? '98 GiB / 100 GiB (Full)' : '108 GiB / 144 GiB (Headroom)'}
        </text>

        <!-- Right Flat IOPS Box (1:1 aligned with After Provisioned IOPS card) -->
        <rect x="572" y="26" width="474" height="264" rx="16" fill="#ffffff" stroke="#e5eaf0" stroke-width="1.2" />
        <text x="594" y="57" class="orig-node-title">Provisioned IOPS</text>
        <text x="1022" y="57" text-anchor="end" class="orig-muted-label">
          {step === 2 ? '6,000 IOPS' : '3,000 IOPS'}
        </text>
        <line x1="594" y1="74" x2="1022" y2="74" stroke="#e5eaf0" />
        {#each [0, 1, 2, 3, 4, 5, 6] as bi}
          {@const h = step === 2 ? 78 + (bi % 3) * 34 : 44 + (bi % 3) * 18}
          <rect
            x={612 + bi * 58}
            y={248 - h}
            width="38"
            height={h}
            rx="6"
            fill={step === 2 ? '#91b8e8' : '#d9eaff'}
            style="transition: height 500ms ease, y 500ms ease;"
          />
        {/each}
      </svg>

    {:else}
      <svg viewBox="0 0 1088 316" class="orig-svg" role="img" aria-label="Original Cast AI databases diagram">
        <rect x="40" y="32" width="276" height="252" rx="16" fill="#ffffff" stroke="#e5eaf0" stroke-width="1.2" />
        <text x="60" y="62" class="orig-node-title">App workloads</text>
        <line x1="58" y1="76" x2="298" y2="76" stroke="#e5eaf0" />
        {#each ['Checkout', 'Catalog', 'Profile', 'Search'] as svc, idx}
          <rect x="58" y={92 + idx * 44} width="240" height="34" rx="8" fill="#d9eaff" />
          <text x="72" y={113 + idx * 44} class="orig-pod-label">{svc}</text>
        {/each}

        <line x1="316" y1="158" x2="414" y2="158" stroke="#91b8e8" stroke-width="2" stroke-dasharray="5 4" />
        <line x1="674" y1="158" x2="768" y2="158" stroke={step >= 3 ? '#237559' : '#91b8e8'} stroke-width="2" />

        <rect
          x="414"
          y="74"
          width="260"
          height="168"
          rx="16"
          fill={step >= 1 ? '#eef6ff' : '#f8fafc'}
          stroke={step >= 1 ? '#0669fd' : '#dce4ed'}
          stroke-dasharray={step >= 1 ? 'none' : '4 3'}
        />
        <text x="544" y="148" text-anchor="middle" class="orig-node-title">
          {step >= 1 ? 'Database Optimizer' : 'Direct traffic'}
        </text>
        <text x="544" y="174" text-anchor="middle" class="orig-muted-label">
          {step >= 2 ? 'Query cache + pooler' : step === 1 ? 'Proxy inspecting' : 'No caching or pooling'}
        </text>

        <rect x="768" y="32" width="280" height="252" rx="16" fill="#ffffff" stroke="#e5eaf0" stroke-width="1.2" />
        <text x="788" y="62" class="orig-node-title">Primary database</text>
        <line x1="786" y1="76" x2="1030" y2="76" stroke="#e5eaf0" />
        <rect x="788" y="100" width="240" height="62" rx="10" fill={step >= 3 ? '#e2f2e9' : '#f1f4f8'} />
        <text x="806" y="136" class="orig-pod-label">
          {step >= 3 ? '40 pooled connections' : '480 direct connections'}
        </text>
        <rect x="788" y="178" width="240" height="62" rx="10" fill="#f1f4f8" />
        <text x="806" y="214" class="orig-pod-label">
          {step >= 3 ? '31% CPU utilization' : step === 2 ? '42% CPU utilization' : '88% CPU utilization'}
        </text>
      </svg>
    {/if}
  </div>

  <!-- Faithful Original Bottom Footer Strip -->
  <div class="orig-footer">
    <div class="orig-legend">
      <span class="orig-legend-item">
        <i class="orig-swatch orig-swatch--used"></i>
        {scenario.originalLegend[0]}
      </span>
      <span class="orig-legend-item">
        <i class="orig-swatch orig-swatch--req"></i>
        {scenario.originalLegend[1]}
      </span>
    </div>
    <div class="orig-pills tabular-nums">
      <span class="orig-pill">{currentStep.originalPills[0]}</span>
      <span class="orig-pill">{currentStep.originalPills[1]}</span>
    </div>
  </div>
</div>

<style>
  .orig-stage-wrap {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #ffffff;
  }

  .orig-canvas-shell {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 24px 6px;
    background: #ffffff;
  }

  .orig-svg {
    width: 100%;
    max-width: 1120px;
    height: 316px;
    display: block;
  }

  .orig-node-title {
    font-family: var(--font-body);
    font-size: 15px;
    font-weight: 600;
    fill: #071a31;
  }

  .orig-pod-label {
    font-family: var(--font-body);
    font-size: 13.5px;
    font-weight: 500;
    fill: #071a31;
  }

  .orig-muted-label {
    font-family: var(--font-body);
    font-size: 12.5px;
    fill: #5f6d77;
  }

  .orig-pill-text {
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 500;
  }

  .orig-footer {
    height: 54px;
    padding: 0 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: #ffffff;
    border-top: 1px solid #f0f4f8;
  }

  .orig-legend {
    display: flex;
    align-items: center;
    gap: 20px;
    font-size: 13px;
    color: #5f6d77;
  }

  .orig-legend-item {
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }

  .orig-swatch {
    width: 11px;
    height: 11px;
    border-radius: 3px;
    display: inline-block;
  }

  .orig-swatch--used {
    background: #d9eaff;
    border: 1px solid #91b8e8;
  }

  .orig-swatch--req {
    background: rgba(217, 234, 255, 0.25);
    border: 1px dashed #91b8e8;
  }

  .orig-pills {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .orig-pill {
    padding: 6px 12px;
    border-radius: 8px;
    background: #f1f4f8;
    color: #071a31;
    font-size: 13px;
    font-weight: 500;
  }
</style>
