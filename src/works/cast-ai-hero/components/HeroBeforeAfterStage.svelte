<script lang="ts">
  import { onMount } from 'svelte';
  import { SCENARIOS, getScenario, type ScenarioId } from '../data/scenarios';
  import OriginalHeroWidget from './OriginalHeroWidget.svelte';
  import RedesignedHeroWidget from './RedesignedHeroWidget.svelte';

  type ViewMode = 'split' | 'before' | 'after';

  let activeId = $state<ScenarioId>('workloads');
  let step = $state(0);
  let stepProgress = $state(0);
  let elapsed = $state(0);
  let playing = $state(true);

  let mode = $state<ViewMode>('split');
  let splitPct = $state(50);
  let isDragging = $state(false);

  let splitSurfaceEl = $state<HTMLDivElement | null>(null);

  const scenario = $derived(getScenario(activeId));
  const currentStepCopy = $derived(scenario.steps[step]);

  function selectScenario(id: ScenarioId) {
    activeId = id;
    step = 0;
    stepProgress = playing ? 0 : 0.92;
  }

  function jumpToStep(idx: number) {
    step = ((idx % 4) + 4) % 4;
    // When paused, snap to settled peak state of the step so visual matches caption & proof pills
    stepProgress = playing ? 0 : 0.92;
  }

  function prevStep() {
    jumpToStep(step - 1);
  }

  function nextStep() {
    jumpToStep(step + 1);
  }

  function togglePlay() {
    playing = !playing;
  }

  function updateSplitFromClientX(clientX: number) {
    if (!splitSurfaceEl) return;
    const rect = splitSurfaceEl.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    splitPct = Math.max(4, Math.min(96, raw));
  }

  function onPointerDown(e: PointerEvent) {
    if (mode !== 'split') return;
    isDragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  }

  function onPointerMove(e: PointerEvent) {
    if (!isDragging) return;
    updateSplitFromClientX(e.clientX);
  }

  function onPointerUp(e: PointerEvent) {
    if (!isDragging) return;
    isDragging = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // pointer already released
    }
  }

  function onHandleKeyDown(e: KeyboardEvent) {
    if (mode !== 'split') return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      splitPct = Math.max(4, splitPct - 5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      splitPct = Math.min(96, splitPct + 5);
    } else if (e.key === 'Home') {
      e.preventDefault();
      splitPct = 6;
    } else if (e.key === 'End') {
      e.preventDefault();
      splitPct = 94;
    }
  }

  onMount(() => {
    // Deep links from the showroom gallery: ?scenario=<id>&step=<0..3>&mode=<before|split|after>
    const params = new URLSearchParams(window.location.search);
    const scenarioParam = params.get('scenario');
    if (scenarioParam && SCENARIOS.some((item) => item.id === scenarioParam)) {
      activeId = scenarioParam as ScenarioId;
      step = 0;
    }
    const stepParam = params.get('step');
    if (stepParam !== null && /^[0-3]$/.test(stepParam)) {
      step = Number(stepParam);
      playing = false;
      stepProgress = 0.92;
    }
    const modeParam = params.get('mode');
    if (modeParam === 'before' || modeParam === 'split' || modeParam === 'after') {
      mode = modeParam;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.min(48, now - lastTs);
      lastTs = now;

      // Always keep live semantic organs gently breathing at 60fps
      elapsed += dtMs / 1000;

      if (playing) {
        const dur = getScenario(activeId).stepDurationMs;
        stepProgress += dtMs / dur;
        if (stepProgress >= 1) {
          stepProgress = 0;
          step = (step + 1) % 4;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  });
</script>

<!-- Clean Inline Portfolio Comparison Bar (Zero Hero/Widget Overlap!) -->
<div class="portfolio-toolbar-wrap">
  <div class="portfolio-toolbar" role="region" aria-label="Portfolio comparison mode switcher">
    <span class="toolbar-label">
      <span class="toolbar-dot" aria-hidden="true"></span>
      Hero redesign demo
    </span>

    <div class="toolbar-modes" role="group" aria-label="Comparison view">
      <button
        type="button"
        class="toolbar-mode-btn"
        class:is-active={mode === 'before'}
        onclick={() => (mode = 'before')}
      >
        Before
      </button>
      <button
        type="button"
        class="toolbar-mode-btn"
        class:is-active={mode === 'split'}
        onclick={() => (mode = 'split')}
      >
        Split Было / Стало
      </button>
      <button
        type="button"
        class="toolbar-mode-btn"
        class:is-active={mode === 'after'}
        onclick={() => (mode = 'after')}
      >
        After
      </button>
    </div>

    {#if mode === 'split'}
      <div class="toolbar-snaps" aria-label="Quick split positions">
        <button type="button" class="toolbar-snap" onclick={() => (splitPct = 20)}>20%</button>
        <button type="button" class="toolbar-snap" onclick={() => (splitPct = 50)}>50%</button>
        <button type="button" class="toolbar-snap" onclick={() => (splitPct = 80)}>80%</button>
      </div>
    {/if}
  </div>
</div>

<div class="cast-hero-stage-shell">
  <!-- 1. Native Cast AI 5-Tab Scenario Switcher -->
  <div class="tabs-outer">
    <div class="scenario-tabs" role="tablist" aria-label="Explore optimization scenarios">
      {#each SCENARIOS as item (item.id)}
        {@const isActive = item.id === activeId}
        <button
          type="button"
          role="tab"
          id="tab-{item.id}"
          aria-selected={isActive}
          class="scenario-tab"
          class:is-active={isActive}
          onclick={() => selectScenario(item.id)}
        >
          <span class="tab-icon" aria-hidden="true">
            {#if item.id === 'workloads'}
              <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
                <rect x="2.5" y="2.5" width="6.2" height="6.2" rx="1.4" stroke="currentColor" stroke-width="1.4" />
                <rect x="11.3" y="2.5" width="6.2" height="6.2" rx="1.4" stroke="currentColor" stroke-width="1.4" />
                <rect x="2.5" y="11.3" width="6.2" height="6.2" rx="1.4" stroke="currentColor" stroke-width="1.4" />
                <rect x="11.3" y="11.3" width="6.2" height="6.2" rx="1.4" stroke="currentColor" stroke-width="1.4" />
              </svg>
            {:else if item.id === 'gpu-sharing'}
              <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
                <rect x="4.5" y="4.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.4" />
                <rect x="7.5" y="7.5" width="5" height="5" rx="0.8" stroke="currentColor" stroke-width="1.3" />
                <path d="M7.5 2v2.5M12.5 2v2.5M7.5 15.5V18M12.5 15.5V18M2 7.5h2.5M2 12.5h2.5M15.5 7.5H18M15.5 12.5H18" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
              </svg>
            {:else if item.id === 'gpu-capacity'}
              <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="7.2" stroke="currentColor" stroke-width="1.4" />
                <ellipse cx="10" cy="10" rx="3.4" ry="7.2" stroke="currentColor" stroke-width="1.2" />
                <path d="M3 10h14" stroke="currentColor" stroke-width="1.2" />
              </svg>
            {:else if item.id === 'storage'}
              <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
                <rect x="3" y="3.5" width="14" height="5.5" rx="1.5" stroke="currentColor" stroke-width="1.4" />
                <rect x="3" y="11" width="14" height="5.5" rx="1.5" stroke="currentColor" stroke-width="1.4" />
                <circle cx="6.2" cy="6.25" r="0.9" fill="currentColor" />
                <circle cx="6.2" cy="13.75" r="0.9" fill="currentColor" />
              </svg>
            {:else}
              <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
                <ellipse cx="10" cy="5.2" rx="6.5" ry="2.4" stroke="currentColor" stroke-width="1.4" />
                <path d="M3.5 5.2v9.6c0 1.3 2.9 2.4 6.5 2.4s6.5-1.1 6.5-2.4V5.2" stroke="currentColor" stroke-width="1.4" />
                <path d="M3.5 10c0 1.3 2.9 2.4 6.5 2.4s6.5-1.1 6.5-2.4" stroke="currentColor" stroke-width="1.3" />
              </svg>
            {/if}
          </span>
          <span class="tab-label">{item.label}</span>
        </button>
      {/each}
    </div>
  </div>

  <!-- 2. Synchronized Step Caption & Controls Bar -->
  <div class="caption-bar">
    <div class="caption-left">
      <span class="step-badge tabular-nums">{currentStepCopy.number}</span>
      <div class="caption-text">
        <strong class="caption-title">{currentStepCopy.title}</strong>
        <p class="caption-desc">{currentStepCopy.description}</p>
      </div>
    </div>

    <div class="caption-controls" role="group" aria-label="Animation steps">
      <div class="progress-segments">
        {#each [0, 1, 2, 3] as idx}
          {@const fillPct = idx < step ? 100 : idx === step ? Math.round(stepProgress * 100) : 0}
          <button
            type="button"
            class="segment-btn"
            aria-label="Go to step 0{idx + 1}"
            aria-current={idx === step ? 'step' : undefined}
            onclick={() => jumpToStep(idx)}
          >
            <span class="segment-track">
              <i class="segment-fill" style="width: {fillPct}%;"></i>
            </span>
          </button>
        {/each}
      </div>

      <div class="step-arrows">
        <button
          type="button"
          class="ctrl-icon-btn"
          aria-label={playing ? 'Pause animation' : 'Play animation'}
          title={playing ? 'Pause' : 'Play'}
          onclick={togglePlay}
        >
          {#if playing}
            <svg width="13" height="13" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <rect x="2.5" y="2" width="3" height="10" rx="1" />
              <rect x="8.5" y="2" width="3" height="10" rx="1" />
            </svg>
          {:else}
            <svg width="13" height="13" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <path d="M3.5 2.2L11.5 7L3.5 11.8V2.2Z" />
            </svg>
          {/if}
        </button>
        <button type="button" class="ctrl-icon-btn" aria-label="Previous step" onclick={prevStep}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <button type="button" class="ctrl-icon-btn" aria-label="Next step" onclick={nextStep}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  </div>

  <!-- 3. Classic Before / After Synchronized Split Comparison Stage -->
  <div
    bind:this={splitSurfaceEl}
    class="comparison-stage"
    class:is-split={mode === 'split'}
    class:is-dragging={isDragging}
    style="--split: {splitPct}%;"
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={onPointerUp}
    onpointercancel={onPointerUp}
  >
    {#if mode === 'before'}
      <OriginalHeroWidget {scenario} {step} />
    {:else if mode === 'after'}
      <RedesignedHeroWidget {scenario} {step} {stepProgress} {elapsed} />
    {:else}
      <!-- Base Layer (Right / After: Native Ported Explainer) -->
      <div class="split-layer split-layer--after">
        <RedesignedHeroWidget {scenario} {step} {stepProgress} {elapsed} />
        <div class="split-corner-tag split-corner-tag--after" aria-hidden="true">
          <span class="corner-dot corner-dot--after"></span>
          After · Native port
        </div>
      </div>

      <!-- Clipped Overlay Layer (Left / Before: Faithful Live Cast AI Widget) -->
      <div class="split-layer split-layer--before" aria-hidden="true">
        <OriginalHeroWidget {scenario} {step} />
        <div class="split-corner-tag split-corner-tag--before">
          <span class="corner-dot corner-dot--before"></span>
          Before · Live cast.ai
        </div>
      </div>

      <!-- Draggable Classic Split Curtain Divider -->
      <div
        class="split-divider"
        role="slider"
        tabindex="0"
        aria-label="Drag to compare Before and After hero widget"
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={Math.round(splitPct)}
        onkeydown={onHandleKeyDown}
      >
        <div class="split-line"></div>
        <div class="split-knob">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M6 4.5L2.5 8L6 11.5M10 4.5L13.5 8L10 11.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  .portfolio-toolbar-wrap {
    margin-top: 34px;
    margin-bottom: 14px;
    display: flex;
    justify-content: center;
  }

  .portfolio-toolbar {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 5px 8px 5px 14px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(7, 26, 49, 0.09);
    box-shadow: 0 4px 14px rgba(7, 26, 49, 0.06);
    font-size: 12.5px;
    color: var(--cast-navy);
  }

  .toolbar-label {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-weight: 500;
    color: var(--cast-slate);
    white-space: nowrap;
  }

  .toolbar-dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: #197a58;
  }

  .toolbar-modes {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border-radius: 999px;
    background: var(--cast-paper);
  }

  .toolbar-mode-btn {
    border: none;
    background: transparent;
    color: var(--cast-muted);
    font-family: var(--font-body);
    font-size: 12.5px;
    font-weight: 500;
    padding: 5px 12px;
    border-radius: 999px;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
    white-space: nowrap;
  }

  .toolbar-mode-btn:hover {
    color: var(--cast-navy);
  }

  .toolbar-mode-btn.is-active {
    background: #ffffff;
    color: var(--cast-navy);
    box-shadow: 0 1px 4px rgba(7, 26, 49, 0.09);
  }

  .toolbar-snaps {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding-left: 6px;
    border-left: 1px solid var(--cast-line);
  }

  .toolbar-snap {
    border: none;
    background: transparent;
    color: var(--cast-muted);
    font-family: var(--font-mono);
    font-size: 11px;
    padding: 4px 6px;
    border-radius: 6px;
    cursor: pointer;
    transition: background-color 130ms ease, color 130ms ease;
  }

  .toolbar-snap:hover {
    background: var(--cast-paper);
    color: var(--cast-navy);
  }

  .cast-hero-stage-shell {
    margin-top: 0;
  }
  .tabs-outer {
    padding: 18px 24px 0;
    background: #ffffff;
  }

  .scenario-tabs {
    display: grid;
    grid-template-columns: minmax(max-content, 1.15fr) repeat(4, minmax(0, 1fr));
    gap: 4px;
    padding: 5px;
    border-radius: 12px;
    background: var(--cast-paper);
  }

  .scenario-tab {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 42px;
    padding: 0 14px;
    border: none;
    border-radius: 9px;
    background: transparent;
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 500;
    color: var(--cast-muted);
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
    white-space: nowrap;
  }

  .scenario-tab:hover {
    color: var(--cast-navy);
  }

  .scenario-tab.is-active {
    background: #ffffff;
    color: var(--cast-navy);
    box-shadow: 0 2px 6px rgba(7, 26, 49, 0.065);
  }

  .tab-icon {
    display: inline-flex;
    color: #7c8c9d;
    transition: color 160ms ease;
  }

  .scenario-tab.is-active .tab-icon {
    color: var(--cast-blue);
  }

  /* Caption Bar */
  .caption-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: 20px 28px 18px;
    background: #ffffff;
    border-bottom: 1px solid #eef2f7;
  }

  .caption-left {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    min-width: 0;
  }

  .step-badge {
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: #e9f2ff;
    color: var(--cast-blue);
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-top: 2px;
  }

  .caption-text {
    min-width: 0;
  }

  .caption-title {
    display: block;
    font-family: var(--font-body);
    font-size: 16px;
    font-weight: 600;
    color: var(--cast-navy);
    line-height: 1.3;
  }

  .caption-desc {
    margin: 3px 0 0;
    font-size: 13.5px;
    line-height: 1.48;
    color: var(--cast-muted);
    max-width: 64ch;
  }

  .caption-controls {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-shrink: 0;
  }

  .progress-segments {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .segment-btn {
    padding: 8px 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  .segment-track {
    display: block;
    width: 28px;
    height: 3.5px;
    border-radius: 999px;
    background: #e2e8f0;
    overflow: hidden;
  }

  .segment-fill {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--cast-blue);
  }

  .step-arrows {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .ctrl-icon-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid #e6ecf3;
    background: #f5f8fc;
    color: var(--cast-navy);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 140ms ease, border-color 140ms ease;
  }

  .ctrl-icon-btn:hover {
    background: #eaf0f8;
    border-color: #d2deec;
  }

  /* Comparison Stage */
  .comparison-stage {
    position: relative;
    height: 386px;
    overflow: hidden;
    background: #ffffff;
  }

  .comparison-stage.is-split {
    cursor: ew-resize;
    touch-action: pan-y;
  }

  .comparison-stage.is-dragging {
    user-select: none;
  }

  .split-layer {
    position: absolute;
    inset: 0;
  }

  .split-layer--after {
    clip-path: inset(0 0 0 var(--split));
  }

  .split-layer--before {
    clip-path: inset(0 calc(100% - var(--split)) 0 0);
  }

  .split-corner-tag {
    position: absolute;
    top: 10px;
    z-index: 6;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 500;
    pointer-events: none;
    backdrop-filter: blur(8px);
  }

  .split-corner-tag--before {
    left: 16px;
    background: rgba(255, 255, 255, 0.9);
    color: #475569;
    border: 1px solid #d8e1ec;
    box-shadow: 0 2px 8px rgba(7, 26, 49, 0.06);
  }

  .split-corner-tag--after {
    right: 16px;
    background: rgba(7, 26, 49, 0.88);
    color: #fbfcfe;
    border: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow: 0 4px 12px rgba(7, 26, 49, 0.18);
  }

  .corner-dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
  }

  .corner-dot--before {
    background: #94a3b8;
  }

  .corner-dot--after {
    background: #10b981;
  }

  /* Draggable Vertical Split Curtain Handle */
  .split-divider {
    position: absolute;
    top: 0;
    bottom: 0;
    left: var(--split);
    transform: translateX(-50%);
    width: 36px;
    z-index: 12;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: ew-resize;
    outline: none;
  }

  .split-line {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 2px;
    background: var(--cast-blue);
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.85), 0 0 16px rgba(6, 105, 253, 0.35);
  }

  .split-knob {
    position: relative;
    width: 34px;
    height: 34px;
    border-radius: 999px;
    background: var(--cast-navy);
    color: #ffffff;
    border: 2px solid #ffffff;
    box-shadow: 0 6px 18px rgba(7, 26, 49, 0.28);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: transform 140ms ease, background-color 140ms ease;
  }

  .split-divider:hover .split-knob,
  .comparison-stage.is-dragging .split-knob {
    background: var(--cast-blue);
    transform: scale(1.08);
  }

  .split-divider:focus-visible .split-knob {
    box-shadow: 0 0 0 3px rgba(6, 105, 253, 0.45), 0 6px 18px rgba(7, 26, 49, 0.28);
  }

  @media (max-width: 1020px) {
    .scenario-tabs {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .caption-bar {
      flex-direction: column;
      align-items: flex-start;
      gap: 14px;
    }

    .comparison-stage {
      height: 360px;
    }

    .toolbar-label,
    .toolbar-snaps {
      display: none;
    }
  }
</style>
