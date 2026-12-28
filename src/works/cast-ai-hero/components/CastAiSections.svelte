<script lang="ts">
  interface ProblemItem {
    id: string;
    label: string;
    heading: string;
    body: string;
    cta: string;
    proofOrg: string;
    proofStat: string;
    proofSub: string;
    metrics: [string, string, string];
  }

  const PROBLEMS: ProblemItem[] = [
    {
      id: 'upkeep',
      label: 'Manual upkeep',
      heading: 'Your engineers spend too much time on infrastructure upkeep',
      body: 'Cast AI rightsizes workloads, provisions nodes from your node templates, and consolidates underused ones, all within the policies you set. When a fix belongs in code, such as Helm values or Terraform, it opens a pull request for your team to review.',
      cta: 'See Kubernetes automation in action',
      proofOrg: 'Altruist',
      proofStat: '85–130 h',
      proofSub: 'engineering hours saved every month on cluster tuning',
      metrics: ['Read-only audit in 5 min', 'Policy-bounded automation', 'GitOps PR sync'],
    },
    {
      id: 'waste',
      label: 'Wasted spend',
      heading: 'Overprovisioned requests quietly double your cloud bill',
      body: 'Teams pad CPU and memory requests for peak traffic and never trim them back. Cast AI measures actual consumption continuously, shrinks bloated footprints without throttling spikes, and retires empty nodes automatically.',
      cta: 'Explore Workload Autoscaler',
      proofOrg: 'Jisr',
      proofStat: '65%',
      proofSub: 'reduction in monthly Kubernetes compute spend',
      metrics: ['6 nodes → 3 nodes packed', 'Zero-downtime consolidation', 'Live burst protection'],
    },
    {
      id: 'gpu',
      label: 'GPU shortage',
      heading: 'Scarce GPUs sit idle in one region while jobs wait in another',
      body: 'Slice physical GPUs across multiple models so inference never wastes an entire accelerator, and tap OMNI Compute to attach available GPUs across AWS, GCP, and Azure directly into your existing cluster.',
      cta: 'Discover OMNI Compute',
      proofOrg: 'Hugging Face',
      proofStat: '3×',
      proofSub: 'higher GPU utilization across multi-model inference fleets',
      metrics: ['Fractional GPU sharing', 'Cross-cloud GPU pooling', 'No cluster migration'],
    },
    {
      id: 'storage',
      label: 'Storage failures',
      heading: 'Static volumes and rigid IOPS stall stateful services',
      body: 'Storage Autoscaler expands cloud volumes proactively before disks fill up and scales IOPS up during write surges, then smoothly back down when demand returns to baseline.',
      cta: 'Inspect Storage Autoscaler',
      proofOrg: 'Yotpo',
      proofStat: '0',
      proofSub: 'disk-full incidents after switching to automated expansion',
      metrics: ['100 → 144 GiB live growth', 'Two-way IOPS scaling', 'Dry-run verification'],
    },
    {
      id: 'database',
      label: 'Database load',
      heading: 'Repeated reads and connection churn saturate primary databases',
      body: 'Drop Database Optimizer inline with zero application code changes to serve hot repeated reads from memory and multiplex hundreds of app sockets into a lean warm pool.',
      cta: 'See Database Optimizer',
      proofOrg: 'Akamai',
      proofStat: '480 → 40',
      proofSub: 'active database connections after inline pooling',
      metrics: ['Sub-ms memory query cache', 'Connection multiplexing', 'No schema changes'],
    },
  ];

  const LOGOS = [
    'Akamai',
    'yotpo.',
    'ITERABLE',
    'NIQ',
    'swisscom',
    'kakao',
    'FICO',
    'BMW GROUP',
    'Hugging Face',
    'ShareChat',
    'CISCO',
    'Roku',
  ];

  const PLATFORM_CARDS = [
    {
      tag: 'Kubernetes Optimization',
      title: 'Right-size workloads, and the nodes follow',
      body: 'Cast AI sets CPU and memory to real usage, then consolidates pods and fits node capacity to match. Keep Cluster Autoscaler or Karpenter, or use Cast AI’s own autoscaler.',
      wide: true,
    },
    {
      tag: 'CAST RADAR',
      title: 'View cost and reliability metrics across every cluster',
      body: 'See what each cluster costs and how its workloads perform, down to error rate, latency, and OOM kills. No code changes.',
      wide: false,
    },
    {
      tag: 'OMNI Compute',
      title: 'Keep one cluster. Attach GPUs from any cloud.',
      body: 'Schedule AI workloads on available GPU capacity across AWS, GCP, and Azure without rebuilding pipelines or splitting control planes.',
      wide: false,
    },
    {
      tag: 'Database Optimizer',
      title: 'Cache hot reads and pool connections inline',
      body: 'Cut primary database CPU load and tail latency in minutes by serving repeated queries from memory and reusing warm connections.',
      wide: false,
    },
    {
      tag: 'Storage Autoscaler',
      title: 'Grow capacity ahead of writes. Scale IOPS both ways.',
      body: 'Eliminate full-disk outages and fixed IOPS bottlenecks while automatically releasing surge throughput once traffic settles.',
      wide: false,
    },
  ];

  let activeProblemIdx = $state(0);
  const currentProblem = $derived(PROBLEMS[activeProblemIdx]);
</script>

<!-- Trusted-by Logo Strip -->
<section id="customers" class="trust-section" aria-label="Trusted by 2,100+ companies">
  <div class="cast-wrap">
    <div class="trust-heading-row">
      <span class="trust-hairline"></span>
      <p class="trust-caption">Trusted by 2,100+ companies</p>
      <span class="trust-hairline"></span>
    </div>

    <div class="marquee-mask">
      <div class="cast-marquee-track">
        {#each [...LOGOS, ...LOGOS] as logo, idx (idx)}
          <span class="trust-logo-word" class:is-bold={logo === 'NIQ' || logo === 'FICO' || logo === 'yotpo.'}>
            {logo}
          </span>
        {/each}
      </div>
    </div>
  </div>
</section>

<!-- Problem-led Sticky Split Section -->
<section id="problems" class="problem-section">
  <div class="cast-wrap">
    <div class="section-intro">
      <h2 class="section-h2">Start with the problem<br />you have today</h2>
      <p class="section-sub">
        Pick the one that sounds like your week, and see how we fixed it for other teams.
      </p>
    </div>

    <div class="problem-split">
      <aside class="problem-rail" aria-label="Infrastructure challenges">
        <div class="problem-nav">
          {#each PROBLEMS as item, i (item.id)}
            <button
              type="button"
              class="problem-nav-btn"
              class:is-active={i === activeProblemIdx}
              onclick={() => (activeProblemIdx = i)}
            >
              <span class="problem-nav-indicator" aria-hidden="true"></span>
              <span>{item.label}</span>
            </button>
          {/each}
        </div>

        <div class="proof-card">
          <div class="proof-org">{currentProblem.proofOrg}</div>
          <div class="proof-stat tabular-nums">{currentProblem.proofStat}</div>
          <p class="proof-sub">{currentProblem.proofSub}</p>
        </div>
      </aside>

      <article class="problem-detail">
        <h3 class="problem-h3">{currentProblem.heading}</h3>
        <p class="problem-body">{currentProblem.body}</p>

        <div class="problem-pills">
          {#each currentProblem.metrics as m}
            <span class="problem-pill">{m}</span>
          {/each}
        </div>

        <a href="#top" class="problem-cta">
          <span>{currentProblem.cta}</span>
          <span aria-hidden="true">→</span>
        </a>
      </article>
    </div>
  </div>
</section>

<!-- Platform Bento Grid -->
<section id="platform" class="platform-section">
  <div class="cast-wrap">
    <div class="section-intro">
      <h2 class="section-h2">One platform for Kubernetes<br />and the infrastructure beneath it</h2>
      <p class="section-sub">
        Workloads, nodes, storage, databases, and GPU capacity, with automation you can verify, not just trust.
      </p>
    </div>

    <div class="bento-grid">
      {#each PLATFORM_CARDS as card (card.tag)}
        <article class="bento-card" class:bento-wide={card.wide}>
          <div class="bento-top">
            <span class="bento-tag">{card.tag}</span>
            <span class="bento-arrow" aria-hidden="true">→</span>
          </div>
          <h3 class="bento-title">{card.title}</h3>
          <p class="bento-body">{card.body}</p>
        </article>
      {/each}
    </div>
  </div>
</section>

<!-- Closing Brand Gradient CTA -->
<section id="cta" class="closing-section">
  <div class="cast-wrap">
    <div class="closing-banner cast-brand-gradient">
      <h2 class="closing-h2">Less tuning. More building.</h2>
      <p class="closing-sub">
        Connect a cluster in read-only mode in under five minutes. Verify savings before automating a single node.
      </p>
      <div class="closing-actions">
        <a href="#top" class="cast-btn cast-btn--hero-cta">
          <span>Start free trial</span>
          <span class="cast-btn-arrow" aria-hidden="true">→</span>
        </a>
        <a href="#top" class="closing-secondary">Back to hero comparison ↑</a>
      </div>
    </div>
  </div>
</section>

<!-- Dark Navy Footer -->
<footer id="footer" class="cast-footer">
  <div class="cast-wrap">
    <div class="footer-top">
      <div class="footer-lead">
        <h2 class="footer-h2">More from every resource.</h2>
        <p class="footer-copy">
          Continuous Kubernetes, GPU, storage, and database optimization built for production teams.
        </p>
        <div class="footer-badges">
          <span>SOC 2 Type II</span>
          <span>ISO 27001</span>
          <span>GDPR Ready</span>
        </div>
      </div>

      <div class="footer-cols">
        <div>
          <h4>Platform</h4>
          <ul>
            <li><a href="#top">Workloads and nodes</a></li>
            <li><a href="#top">GPU sharing</a></li>
            <li><a href="#top">OMNI Compute</a></li>
            <li><a href="#top">Storage Autoscaler</a></li>
            <li><a href="#top">Database Optimizer</a></li>
          </ul>
        </div>
        <div>
          <h4>Solutions</h4>
          <ul>
            <li><a href="#problems">Reduce cloud spend</a></li>
            <li><a href="#problems">AI & GPU fleets</a></li>
            <li><a href="#problems">Platform engineering</a></li>
            <li><a href="#customers">Customer stories</a></li>
          </ul>
        </div>
        <div>
          <h4>Company</h4>
          <ul>
            <li><a href="#platform">About Cast AI</a></li>
            <li><a href="#platform">Security & trust</a></li>
            <li><a href="#platform">Careers</a></li>
            <li><a href="#cta">Contact sales</a></li>
          </ul>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <span>Local portfolio concept · Native Hero Widget Redesign for Cast AI</span>
      <span>Interactive Before / After Port Demo</span>
    </div>
  </div>
</footer>

<style>
  /* Trust Marquee */
  .trust-section {
    padding: 58px 0 72px;
    background: var(--cast-ivory);
    border-top: 1px solid rgba(7, 26, 49, 0.05);
  }

  .trust-heading-row {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 34px;
  }

  .trust-hairline {
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, transparent, #dce4ed 50%, transparent);
  }

  .trust-caption {
    margin: 0;
    font-size: 14px;
    color: var(--cast-muted);
    font-weight: 400;
    white-space: nowrap;
  }

  .marquee-mask {
    overflow: hidden;
    mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  }

  .trust-logo-word {
    font-family: var(--font-display);
    font-size: 21px;
    font-weight: 500;
    letter-spacing: -0.02em;
    color: #203247;
    opacity: 0.72;
    user-select: none;
  }

  .trust-logo-word.is-bold {
    font-weight: 700;
    letter-spacing: -0.03em;
  }

  /* Problem Section */
  .problem-section {
    padding: 64px 0 96px;
    background: var(--cast-ivory);
  }

  .section-intro {
    max-width: 680px;
    margin-bottom: 48px;
  }

  .section-h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(2rem, 3.3vw, 2.9rem);
    line-height: 1.13;
    letter-spacing: -0.025em;
    font-weight: 500;
    color: var(--cast-navy);
  }

  .section-sub {
    margin: 14px 0 0;
    font-size: 16.5px;
    line-height: 1.65;
    color: var(--cast-muted);
  }

  .problem-split {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 56px;
    align-items: start;
  }

  .problem-rail {
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  .problem-nav {
    display: flex;
    flex-direction: column;
    border-left: 1px solid var(--cast-line);
  }

  .problem-nav-btn {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 11px 16px;
    background: transparent;
    border: none;
    text-align: left;
    font-family: var(--font-body);
    font-size: 15px;
    color: var(--cast-muted);
    cursor: pointer;
    transition: color 150ms ease;
  }

  .problem-nav-btn:hover {
    color: var(--cast-navy);
  }

  .problem-nav-btn.is-active {
    color: var(--cast-navy);
    font-weight: 500;
  }

  .problem-nav-indicator {
    position: absolute;
    left: -1px;
    top: 8px;
    bottom: 8px;
    width: 2px;
    border-radius: 2px;
    background: transparent;
    transition: background-color 150ms ease;
  }

  .problem-nav-btn.is-active .problem-nav-indicator {
    background: var(--cast-blue);
  }

  .proof-card {
    padding: 20px;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid var(--cast-line);
    box-shadow: 0 6px 20px rgba(7, 26, 49, 0.04);
  }

  .proof-org {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--cast-blue);
    margin-bottom: 6px;
  }

  .proof-stat {
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 500;
    letter-spacing: -0.02em;
    color: var(--cast-navy);
    line-height: 1.1;
  }

  .proof-sub {
    margin: 8px 0 0;
    font-size: 13.5px;
    line-height: 1.5;
    color: var(--cast-muted);
  }

  .problem-detail {
    padding: 36px 40px;
    border-radius: 18px;
    background: #ffffff;
    border: 1px solid var(--cast-line);
    box-shadow: 0 10px 30px rgba(7, 26, 49, 0.04);
  }

  .problem-h3 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.5rem, 2.2vw, 1.95rem);
    line-height: 1.22;
    letter-spacing: -0.02em;
    font-weight: 500;
    color: var(--cast-navy);
    max-width: 600px;
  }

  .problem-body {
    margin: 16px 0 24px;
    font-size: 16px;
    line-height: 1.68;
    color: var(--cast-slate);
    max-width: 64ch;
  }

  .problem-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 24px;
  }

  .problem-pill {
    padding: 6px 12px;
    border-radius: 8px;
    background: var(--cast-paper);
    color: var(--cast-navy);
    font-size: 13px;
    font-weight: 500;
  }

  .problem-cta {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border-radius: 8px;
    background: var(--cast-paper);
    color: var(--cast-navy);
    font-size: 14px;
    font-weight: 500;
    text-decoration: none;
    transition: background-color 150ms ease;
  }

  .problem-cta:hover {
    background: var(--cast-paper-hover);
  }

  /* Platform Bento Grid */
  .platform-section {
    padding: 40px 0 96px;
    background: var(--cast-ivory);
  }

  .bento-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }

  .bento-card {
    padding: 32px;
    border-radius: 18px;
    background: var(--cast-cloud);
    border: 1px solid rgba(7, 26, 49, 0.05);
    display: flex;
    flex-direction: column;
    gap: 14px;
    transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
  }

  .bento-card:hover {
    transform: translateY(-2px);
    border-color: rgba(6, 105, 253, 0.22);
    box-shadow: 0 12px 32px rgba(7, 26, 49, 0.06);
  }

  .bento-wide {
    grid-column: span 2;
  }

  .bento-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .bento-tag {
    font-size: 13px;
    font-weight: 500;
    color: var(--cast-slate);
  }

  .bento-arrow {
    color: var(--cast-navy);
    font-size: 16px;
  }

  .bento-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 26px;
    line-height: 1.2;
    letter-spacing: -0.02em;
    font-weight: 500;
    color: var(--cast-navy);
    max-width: 460px;
  }

  .bento-body {
    margin: 0;
    font-size: 15px;
    line-height: 1.62;
    color: var(--cast-slate);
    max-width: 56ch;
  }

  /* Closing Banner */
  .closing-section {
    padding: 0 0 88px;
  }

  .closing-banner {
    padding: 64px 48px;
    border-radius: 22px;
    text-align: center;
    color: #ffffff;
  }

  .closing-h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(2rem, 3.6vw, 3.25rem);
    font-weight: 500;
    letter-spacing: -0.025em;
    line-height: 1.1;
  }

  .closing-sub {
    margin: 14px auto 28px;
    max-width: 560px;
    font-size: 16.5px;
    line-height: 1.6;
    color: rgba(251, 252, 254, 0.88);
  }

  .closing-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }

  .closing-secondary {
    color: #ffffff;
    font-size: 14.5px;
    font-weight: 500;
    text-decoration: none;
    padding: 12px 18px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.24);
    transition: background-color 150ms ease;
  }

  .closing-secondary:hover {
    background: rgba(255, 255, 255, 0.22);
  }

  /* Footer */
  .cast-footer {
    background: var(--cast-navy);
    color: var(--cast-ivory);
    padding: 72px 0 96px;
  }

  .footer-top {
    display: grid;
    grid-template-columns: 1.1fr 1.4fr;
    gap: 64px;
    padding-bottom: 48px;
    border-bottom: 1px solid rgba(251, 252, 254, 0.12);
  }

  .footer-h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: 34px;
    font-weight: 500;
    letter-spacing: -0.02em;
    line-height: 1.15;
  }

  .footer-copy {
    margin: 14px 0 22px;
    font-size: 15px;
    line-height: 1.6;
    color: rgba(251, 252, 254, 0.72);
    max-width: 380px;
  }

  .footer-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .footer-badges span {
    padding: 5px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-family: var(--font-mono);
    background: rgba(251, 252, 254, 0.08);
    border: 1px solid rgba(251, 252, 254, 0.14);
    color: rgba(251, 252, 254, 0.85);
  }

  .footer-cols {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 32px;
  }

  .footer-cols h4 {
    margin: 0 0 14px;
    font-size: 13px;
    font-weight: 500;
    color: rgba(251, 252, 254, 0.55);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .footer-cols ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .footer-cols a {
    color: rgba(251, 252, 254, 0.86);
    text-decoration: none;
    font-size: 14.5px;
  }

  .footer-cols a:hover {
    color: #ffffff;
  }

  .footer-bottom {
    padding-top: 24px;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 12px;
    font-size: 13px;
    color: rgba(251, 252, 254, 0.55);
  }

  @media (max-width: 960px) {
    .problem-split,
    .bento-grid,
    .footer-top {
      grid-template-columns: 1fr;
      gap: 28px;
    }

    .bento-wide {
      grid-column: span 1;
    }

    .footer-cols {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
