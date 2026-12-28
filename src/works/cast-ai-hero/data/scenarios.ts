export type ScenarioId =
  | 'workloads'
  | 'gpu-sharing'
  | 'gpu-capacity'
  | 'storage'
  | 'databases';

export interface StepCopy {
  number: string;
  title: string;
  description: string;
  proofMetric: string;
  secondaryPill: string;
  originalPills: [string, string];
}

export interface ScenarioSpec {
  id: ScenarioId;
  label: string;
  shortLabel: string;
  legendLeft: { color: string; label: string; kind: 'solid' | 'dashed' | 'dot' };
  legendRight: { color: string; label: string; kind: 'solid' | 'dashed' | 'dot' };
  originalLegend: [string, string];
  stepDurationMs: number;
  steps: [StepCopy, StepCopy, StepCopy, StepCopy];
}

export const SCENARIOS: readonly ScenarioSpec[] = [
  {
    id: 'workloads',
    label: 'Workloads and nodes',
    shortLabel: 'Workloads',
    legendLeft: { color: '#0669fd', label: 'Active workload', kind: 'solid' },
    legendRight: { color: '#b47b38', label: 'Idle reserved request', kind: 'dashed' },
    originalLegend: ['Resources used', 'Resources requested'],
    stepDurationMs: 2800,
    steps: [
      {
        number: '01',
        title: 'See where capacity is idle',
        description:
          'Six workloads run across four partially used nodes, each padded with unused CPU and memory requests.',
        proofMetric: '4 active nodes',
        secondaryPill: '6 workloads · 54% idle',
        originalPills: ['6 workloads', '4 active nodes'],
      },
      {
        number: '02',
        title: 'Right-size to real demand',
        description:
          'Workload Autoscaler trims unused request headroom to real usage while absorbing live API traffic bursts.',
        proofMetric: 'Right-sized live',
        secondaryPill: 'Burst headroom verified',
        originalPills: ['6 workloads', '4 active nodes'],
      },
      {
        number: '03',
        title: 'Give every workload a better home',
        description:
          'Queue and Scheduler consolidate onto Nodes 01 and 02 with zero downtime while source pods drain safely.',
        proofMetric: 'Zero downtime',
        secondaryPill: 'Draining Nodes 03 & 04',
        originalPills: ['6 workloads', '4 active nodes'],
      },
      {
        number: '04',
        title: 'Same workloads. Less idle capacity.',
        description:
          'Emptied nodes are removed automatically. All six workloads run cleanly packed on half the compute.',
        proofMetric: '2 active nodes',
        secondaryPill: '−50% compute footprint',
        originalPills: ['6 workloads', '2 active nodes'],
      },
    ],
  },
  {
    id: 'gpu-sharing',
    label: 'GPU sharing',
    shortLabel: 'GPU sharing',
    legendLeft: { color: '#0669fd', label: 'Allocated model slice', kind: 'solid' },
    legendRight: { color: '#b47b38', label: 'Unallocated GPU silicon', kind: 'dashed' },
    originalLegend: ['GPU allocated', 'Idle GPU capacity'],
    stepDurationMs: 2800,
    steps: [
      {
        number: '01',
        title: 'One model. One GPU.',
        description:
          'Default scheduling binds an entire physical GPU to each model, leaving most of every accelerator idle.',
        proofMetric: '3 physical GPUs',
        secondaryPill: '3 models · 1 slot each',
        originalPills: ['3 models', '3 physical GPUs'],
      },
      {
        number: '02',
        title: 'Allocate only what the model needs',
        description:
          'Fractional GPU sharing partitions GPU 01 into isolated slices sized to real VRAM and compute demand.',
        proofMetric: '3 slices carved',
        secondaryPill: '53% · 28% · 19% GPU',
        originalPills: ['3 models', '3 physical GPUs'],
      },
      {
        number: '03',
        title: 'Add models to the same GPU',
        description:
          'Vision and Embed move into their isolated slices on GPU 01 without interrupting active inference.',
        proofMetric: 'Consolidating models',
        secondaryPill: 'GPU 02 & 03 draining',
        originalPills: ['3 models', '2 physical GPUs'],
      },
      {
        number: '04',
        title: 'Three models. One GPU.',
        description:
          'Unused GPUs scale down immediately. Three AI models run isolated on one physical accelerator.',
        proofMetric: '1 physical GPU',
        secondaryPill: '3 models · −67% GPU cost',
        originalPills: ['3 models', '1 physical GPU'],
      },
    ],
  },
  {
    id: 'gpu-capacity',
    label: 'GPU capacity',
    shortLabel: 'GPU capacity',
    legendLeft: { color: '#197a58', label: 'OMNI fabric link', kind: 'solid' },
    legendRight: { color: '#0669fd', label: 'Available GPU blade', kind: 'dot' },
    originalLegend: ['Matched capacity', 'Unavailable pool'],
    stepDurationMs: 2800,
    steps: [
      {
        number: '01',
        title: 'Keep your workload in one cluster',
        description:
          'Your AI workload waits for local GPUs while available capacity sits fragmented across cloud providers.',
        proofMetric: '0 local GPUs',
        secondaryPill: 'Workload pending',
        originalPills: ['3 clouds', '0 GPUs attached'],
      },
      {
        number: '02',
        title: 'Find the right GPUs',
        description:
          'OMNI Compute probes AWS, GCP, and Azure in parallel, skipping full pools and matching open GCP blades.',
        proofMetric: 'GCP matched',
        secondaryPill: '2× H100 available',
        originalPills: ['3 clouds', '1 matched cloud'],
      },
      {
        number: '03',
        title: 'Connect available GPU capacity',
        description:
          'High-bandwidth fabric attaches remote GCP GPUs directly into your cluster so inference starts immediately.',
        proofMetric: '+2 GPUs attached',
        secondaryPill: 'OMNI link active',
        originalPills: ['3 clouds', '1 matched cloud'],
      },
      {
        number: '04',
        title: 'Same cluster. More GPU capacity.',
        description:
          'No cluster migration or pipeline changes. One control plane tapping GPU capacity across any cloud.',
        proofMetric: '1 cluster · Any cloud',
        secondaryPill: 'GCP ⇄ OMNI live',
        originalPills: ['3 clouds', '1 matched cloud'],
      },
    ],
  },
  {
    id: 'storage',
    label: 'Storage',
    shortLabel: 'Storage',
    legendLeft: { color: '#0669fd', label: 'Active writes & data', kind: 'solid' },
    legendRight: { color: '#197a58', label: 'Automated headroom', kind: 'dashed' },
    originalLegend: ['Used volume / IOPS', 'Provisioned ceiling'],
    stepDurationMs: 2800,
    steps: [
      {
        number: '01',
        title: 'Full disks stop writes.',
        description:
          'Static 100 GiB volumes hit capacity while fixed 3,000 IOPS ceilings queue incoming bursts and stall apps.',
        proofMetric: '100 GiB · Choked',
        secondaryPill: '3,000 IOPS ceiling',
        originalPills: ['100 GiB full', '3,000 IOPS'],
      },
      {
        number: '02',
        title: 'Grow the volume before it fills.',
        description:
          'Storage Autoscaler expands capacity proactively from 100 to 144 GiB ahead of rising writes with zero downtime.',
        proofMetric: '144 GiB elastic',
        secondaryPill: '+44% headroom opened',
        originalPills: ['144 GiB active', '3,000 IOPS'],
      },
      {
        number: '03',
        title: 'Fixed IOPS hold demand back.',
        description:
          'During heavy write spikes, provisioned IOPS open dynamically from 3,000 to 6,000 to clear throughput queues.',
        proofMetric: '6,000 IOPS surge',
        secondaryPill: 'Zero write queueing',
        originalPills: ['144 GiB active', '6,000 IOPS'],
      },
      {
        number: '04',
        title: 'Scale IOPS up. Then back down.',
        description:
          'Once the burst subsides, IOPS contract smoothly back to 3,000 so you only pay for throughput you use.',
        proofMetric: '3,000 IOPS settled',
        secondaryPill: '144 GiB · Demand-fit',
        originalPills: ['144 GiB active', '3,000 IOPS'],
      },
    ],
  },
  {
    id: 'databases',
    label: 'Databases',
    shortLabel: 'Databases',
    legendLeft: { color: '#197a58', label: 'In-memory cache hit', kind: 'solid' },
    legendRight: { color: '#0669fd', label: 'Multiplexed pool', kind: 'dot' },
    originalLegend: ['Cached / pooled', 'Direct DB load'],
    stepDurationMs: 2800,
    steps: [
      {
        number: '01',
        title: 'See how your database is doing.',
        description:
          'Application services open 480 direct connections and send repeated reads straight to the primary database.',
        proofMetric: '480 direct conns',
        secondaryPill: '88% DB CPU load',
        originalPills: ['480 connections', '88% DB CPU'],
      },
      {
        number: '02',
        title: 'Fix what matters most.',
        description:
          'Database Optimizer slips transparently inline between apps and PostgreSQL—zero code or schema changes.',
        proofMetric: 'Proxy inline',
        secondaryPill: 'Zero code changes',
        originalPills: ['480 connections', 'Proxy inspecting'],
      },
      {
        number: '03',
        title: 'Serve repeated reads from memory.',
        description:
          'Repeated read queries return straight from the optimizer’s memory cache in sub-millisecond latency.',
        proofMetric: '74% cache hit',
        secondaryPill: '0.4 ms read return',
        originalPills: ['74% cached', '42% DB CPU'],
      },
      {
        number: '04',
        title: 'Reuse connections. Reduce overhead.',
        description:
          'Connection multiplexing funnels 480 app sockets into 40 warm database connections, cutting CPU load by 62%.',
        proofMetric: '480 → 40 conns',
        secondaryPill: '−62% DB CPU load',
        originalPills: ['40 pooled conns', '31% DB CPU'],
      },
    ],
  },
];

export function getScenario(id: ScenarioId): ScenarioSpec {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}
