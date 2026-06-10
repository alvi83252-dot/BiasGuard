# BiasGuard - ML Fairness & Drift Monitor

Automatically detect, explain, and mitigate bias, drift, and anomalies in machine learning models using Arize MCP.

## Tech Stack

- **Next.js 15** (App Router, TypeScript)
- **TailwindCSS 4**
- **Arize MCP** (Model Monitoring)
- **Recharts** (Visualizations)
- **PostgreSQL / SurrealDB** (Optional Storage)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy the environment template and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/analyze` | POST | Run bias, drift, or anomaly analysis |
| `/api/audit` | POST | Run a full ML audit |
| `/api/compare` | POST | Compare two or more models |
| `/api/upload` | POST | Upload dataset to Arize |

## Analysis Types

- **bias** - Demographic bias and fairness analysis across slices
- **drift** - Prediction and feature drift detection
- **anomaly** - Outlier, spike, and instability detection
- **full_audit** - Comprehensive analysis (bias + drift + anomaly + audit report)

## Optional Modules

- **Auto-Documentation** - Generate compliance-ready audit reports
- **Pipeline Repair** - SQL patches and dbt model updates
- **Visualization Layer** - Chart-ready JSON and comparison tables
- **Local Storage** - PostgreSQL/SurrealDB schema and queries
- **Auto-Refactor** - Rewrite preprocessing pipelines
- **Multi-Model Comparison** - Compare fairness and stability across models

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts
│   │   ├── audit/route.ts
│   │   ├── compare/route.ts
│   │   └── upload/route.ts
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── dashboard/
│   │   ├── DashboardLayout.tsx
│   │   ├── BiasPanel.tsx
│   │   ├── DriftPanel.tsx
│   │   ├── AnomalyPanel.tsx
│   │   ├── MitigationPanel.tsx
│   │   ├── SummaryCard.tsx
│   │   └── VisualizationPanel.tsx
│   ├── charts/
│   └── shared/
│       ├── Card.tsx
│       └── Badge.tsx
├── lib/
│   ├── agent/
│   │   └── orchestrator.ts
│   ├── arize-mcp/
│   │   ├── client.ts
│   │   └── types.ts
│   ├── bias/
│   │   └── analyzer.ts
│   ├── drift/
│   │   └── detector.ts
│   ├── anomaly/
│   │   └── detector.ts
│   ├── mitigation/
│   │   └── planner.ts
│   ├── modules/
│   │   ├── auto-doc.ts
│   │   ├── auto-refactor.ts
│   │   ├── multi-model.ts
│   │   ├── pipeline-repair.ts
│   │   ├── storage.ts
│   │   └── visualization.ts
│   └── types.ts
└── ...
```
