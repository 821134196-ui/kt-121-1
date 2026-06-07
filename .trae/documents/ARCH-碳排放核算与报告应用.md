## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (React + Vite)
        A["UI 组件层"] --> A1["页面组件"]
        A --> A2["图表组件 (ECharts)"]
        A --> A3["状态管理 (Zustand)"]
        B["业务模块"] --> B1["排放源模块"]
        B --> B2["因子库模块"]
        B --> B3["核算引擎模块"]
        B --> B4["报告模板模块"]
        B --> B5["审计模块"]
        B --> B6["导出模块"]
    end

    subgraph "API 层 (Express)"
        C["REST API"]
        D["核算服务层"] --> D1["排放源 Service"]
        D --> D2["因子库 Service"]
        D --> D3["核算计算引擎"]
        D --> D4["报告生成 Service"]
        D --> D5["审计 Service"]
        E["数据访问层"]
    end

    subgraph "数据层"
        F["内存数据 / Mock 数据"]
    end

    A1 --> C
    A2 --> C
    A3 --> C
    C --> D
    D --> E
    E --> F
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：TailwindCSS@3
- **状态管理**：Zustand
- **路由**：React Router DOM
- **图表库**：ECharts (echarts-for-react)
- **图标库**：lucide-react
- **UI 组件**：Radix UI 基础组件
- **后端**：Express@4 + TypeScript (ESM)
- **数据层**：内存 Mock 数据结构，无外部数据库
- **导出**：jspdf + xlsx (SheetJS)

## 3. 路由定义

| 路由 | 页面 | 用途 |
|------|------|------|
| `/` | Dashboard | 仪表盘总览 |
| `/emission-sources` | EmissionSources | 排放源管理（范围1/2/3） |
| `/factor-library` | FactorLibrary | 因子库管理 |
| `/calculation` | CalculationEngine | 核算引擎 |
| `/reports` | ReportCenter | 报告中心（GHG Protocol） |
| `/audit` | AuditTrail | 审计追踪 |
| `/export` | ExportCenter | 数据导出 |

## 4. 核心模块文件结构

```
src/
├── models/              # 排放源模型 & 类型定义
│   ├── emission.ts    # 排放源、活动数据、范围分类
│   ├── factor.ts      # 排放因子、单位换算
│   ├── calculation.ts # 核算任务、结果、Uncertainty
│   ├── report.ts      # 报告模板、章节
│   └── audit.ts       # 审计日志、审批
├── engine/              # 核算引擎
│   └── calculator.ts  # 核心计算逻辑
├── store/              # Zustand stores
│   ├── emissionStore.ts
│   ├── factorStore.ts
│   ├── calculationStore.ts
│   ├── reportStore.ts
│   └── auditStore.ts
├── pages/              # 页面
├── components/          # 通用组件
├── utils/              # 工具函数
│   ├── unitConverter.ts
│   └── exportHelper.ts
api/
├── routes/
├── services/
└── index.ts
```

## 5. 数据模型

```mermaid
erDiagram
    EMISSION_SOURCE ||--o{ ACTIVITY_DATA : "包含"
    EMISSION_SOURCE {
        string id PK
        string name
        enum scope "SCOPE1/SCOPE2/SCOPE3"
        string category
        string subcategory
        string organization
    }
    ACTIVITY_DATA {
        string id PK
        string sourceId FK
        number value
        string unit
        string period
        date date
    }
    EMISSION_FACTOR {
        string id PK
        string name
        string version
        number co2Factor
        number ch4Factor
        number n2oFactor
        string sourceUnit
        string targetUnit
    }
    CALCULATION_TASK ||--o{ CALCULATION_RESULT : "产出"
    CALCULATION_TASK {
        string id PK
        string name
        string dimension "org/product/project"
        string factorVersion
        date created_at
    }
    CALCULATION_RESULT {
        string id PK
        string taskId FK
        number scope1Emission
        number scope2Emission
        number scope3Emission
        number totalEmission
        string uncertainty "占位"
    }
    AUDIT_LOG {
        string id PK
        string entityType
        string entityId
        string action
        string operator
        date timestamp
        json beforeData
        json afterData
    }
    REPORT_TEMPLATE {
        string id PK
        string name
        string standard "GHG Protocol"
        json sections
    }
```

## 6. API 定义

```typescript
// 排放源
GET    /api/emission-sources          # 获取排放源列表
POST   /api/emission-sources          # 新增排放源
PUT    /api/emission-sources/:id      # 更新排放源
DELETE /api/emission-sources/:id      # 删除排放源
POST   /api/emission-sources/batch  # 批量导入活动数据

// 因子库
GET    /api/factors                   # 获取因子列表
GET    /api/factors/versions        # 获取因子版本列表
POST   /api/factors/convert         # 单位换算

// 核算引擎
POST   /api/calculation/run           # 执行核算
GET    /api/calculation/results       # 获取核算结果

// 报告
GET    /api/reports/templates        # 获取报告模板
POST   /api/reports/generate         # 生成报告

// 审计
GET    /api/audit/logs               # 获取审计日志
POST   /api/audit/approve            # 审批（占位）

// 导出
POST   /api/export/pdf             # 导出 PDF
POST   /api/export/excel           # 导出 Excel
```
