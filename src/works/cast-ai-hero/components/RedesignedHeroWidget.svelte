<script lang="ts">
  import type { ScenarioSpec } from '../data/scenarios';
  import WorkloadsBentoScene from './scenes/WorkloadsBentoScene.svelte';
  import GpuSharingScene from './scenes/GpuSharingScene.svelte';
  import GpuCapacityScene from './scenes/GpuCapacityScene.svelte';
  import StorageEngineScene from './scenes/StorageEngineScene.svelte';
  import DatabasesProxyScene from './scenes/DatabasesProxyScene.svelte';

  interface Props {
    scenario: ScenarioSpec;
    step: number;
    stepProgress: number;
    elapsed: number;
  }

  let { scenario, step, stepProgress, elapsed }: Props = $props();
  const currentStep = $derived(scenario.steps[step]);
</script>

<div class="port-stage-wrap">
  <div class="port-canvas-shell">
    {#if scenario.id === 'workloads'}
      <WorkloadsBentoScene {step} {stepProgress} {elapsed} />
    {:else if scenario.id === 'gpu-sharing'}
      <GpuSharingScene {step} {stepProgress} {elapsed} />
    {:else if scenario.id === 'gpu-capacity'}
      <GpuCapacityScene {step} {stepProgress} {elapsed} />
    {:else if scenario.id === 'storage'}
      <StorageEngineScene {step} {stepProgress} {elapsed} />
    {:else}
      <DatabasesProxyScene {step} {stepProgress} {elapsed} />
    {/if}
  </div>

  <!-- Native Cast AI Proof & Legend Footer Strip (aligned 1:1 with Original footer height) -->
  <div class="port-footer">
    <div class="port-legend">
      <span class="port-legend-item">
        <i
          class="port-swatch"
          class:is-dashed={scenario.legendLeft.kind === 'dashed'}
          class:is-dot={scenario.legendLeft.kind === 'dot'}
          style="--sw: {scenario.legendLeft.color};"
        ></i>
        {scenario.legendLeft.label}
      </span>
      <span class="port-legend-item">
        <i
          class="port-swatch"
          class:is-dashed={scenario.legendRight.kind === 'dashed'}
          class:is-dot={scenario.legendRight.kind === 'dot'}
          style="--sw: {scenario.legendRight.color};"
        ></i>
        {scenario.legendRight.label}
      </span>
    </div>

    <div class="port-pills tabular-nums">
      <span class="port-pill port-pill--secondary">{currentStep.secondaryPill}</span>
      <span class="port-pill port-pill--proof" class:is-complete={step === 3}>
        <i class="proof-dot" aria-hidden="true"></i>
        {currentStep.proofMetric}
      </span>
    </div>
  </div>
</div>

<style>
  .port-stage-wrap {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #ffffff;
  }

  .port-canvas-shell {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 24px 6px;
    background: #f6f9fd;
  }

  .port-footer {
    height: 54px;
    padding: 0 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: #ffffff;
    border-top: 1px solid #e7edf5;
  }

  .port-legend {
    display: flex;
    align-items: center;
    gap: 20px;
    font-size: 13px;
    color: #4b5d70;
  }

  .port-legend-item {
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }

  .port-swatch {
    width: 11px;
    height: 11px;
    border-radius: 3px;
    display: inline-block;
    background: color-mix(in srgb, var(--sw) 18%, white);
    border: 1.4px solid var(--sw);
  }

  .port-swatch.is-dashed {
    border-style: dashed;
    background: color-mix(in srgb, var(--sw) 10%, white);
  }

  .port-swatch.is-dot {
    border-radius: 999px;
    background: var(--sw);
  }

  .port-pills {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .port-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
  }

  .port-pill--secondary {
    background: #f1f4f8;
    color: #334155;
  }

  .port-pill--proof {
    background: #edf5ff;
    color: #0669fd;
    border: 1px solid rgba(6, 105, 253, 0.16);
    transition: background-color 260ms ease, color 260ms ease, border-color 260ms ease;
  }

  .port-pill--proof.is-complete {
    background: #e7f6ef;
    color: #16654a;
    border-color: rgba(16, 185, 129, 0.25);
  }

  .proof-dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: currentColor;
  }
</style>
