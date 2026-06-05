## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React SPA<br/>Vite + TailwindCSS"]
        B["路由管理<br/>React Router v6"]
        C["状态管理<br/>Zustand"]
        D["图表库<br/>Recharts"]
    end
    subgraph "数据层"
        E["Mock数据服务<br/>本地JSON"]
        F["IndexedDB<br/>本地缓存"]
    end
    A --> B
    A --> C
    A --> D
    A --> E
    A --> F
```

## 2. 技术说明

- 前端：React@18 + TailwindCSS@3 + Vite
- 初始化工具：Vite
- 状态管理：Zustand（轻量级全局状态）
- 图表：Recharts（数据看板可视化）
- 路由：React Router v6
- 后端：无（使用 Mock 数据模拟）
- 数据库：无（本地 Mock 数据 + localStorage 持久化）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| /login | 登录页，角色选择与认证 |
| / | 首页数据看板 |
| /residents | 住户管理，房屋绑定与物业费方案 |
| /repair | 报修中心，工单列表 |
| /repair/:id | 报修工单详情，位置追踪与评价 |
| /repair/new | 提交新报修 |
| /visitor | 访客预约列表 |
| /visitor/new | 新建访客预约 |
| /visitor/qrcode/:id | 访客二维码展示 |
| /express | 快递代收列表 |
| /express/register | 快递投件登记 |
| /parking | 车位共享地图与列表 |
| /parking/publish | 发布车位共享 |
| /parking/rent/:id | 租用车位 |
| /mutual-aid | 邻里互助需求列表 |
| /mutual-aid/new | 发布互助需求 |
| /activities | 社区活动列表 |
| /activities/:id | 活动详情，报名签到 |
| /profile | 个人中心，权限信息 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    "住户" ||--o{ "房屋绑定" : has
    "住户" ||--o{ "报修工单" : submits
    "住户" ||--o{ "访客预约" : creates
    "住户" ||--o{ "邻里需求" : publishes
    "住户" ||--o{ "活动报名" : registers
    "房屋" ||--o{ "房屋绑定" : bound
    "房屋" }o--|| "楼栋" : belongs
    "维修师傅" ||--o{ "报修工单" : assigned
    "快递" }o--|| "住户" : belongs
    "车位" }o--|| "住户" : owned
    "车位共享" }o--|| "车位" : from
    "邻里需求" ||--o{ "接单记录" : has
    "活动" ||--o{ "活动报名" : has
```

### 4.2 核心数据结构

**住户 (Resident)**
```typescript
interface Resident {
  id: string
  name: string
  phone: string
  role: 'resident' | 'building_leader' | 'property_manager'
  buildingId: string
  unitId: string
  roomId: string
  avatar: string
  points: number
}
```

**房屋 (Room)**
```typescript
interface Room {
  id: string
  buildingId: string
  unitId: string
  roomNumber: string
  area: number
  residentCount: number
  propertyFeePlans: PropertyFeePlan[]
}
```

**报修工单 (RepairOrder)**
```typescript
interface RepairOrder {
  id: string
  residentId: string
  type: 'plumbing' | 'electrical' | 'door' | 'elevator' | 'other'
  description: string
  images: string[]
  status: 'pending' | 'assigned' | 'in_progress' | 'completed'
  workerId: string
  workerLocation: { lat: number; lng: number }
  createdAt: string
  assignedAt: string
  completedAt: string
  rating: number
  ratingComment: string
}
```

**访客预约 (VisitorAppointment)**
```typescript
interface VisitorAppointment {
  id: string
  residentId: string
  visitorName: string
  visitorPhone: string
  purpose: string
  qrCode: string
  validUntil: string
  status: 'pending' | 'arrived' | 'expired'
}
```

**快递 (Express)**
```typescript
interface Express {
  id: string
  residentId: string
  courierName: string
  courierPhone: string
  trackingNo: string
  lockerCode: string
  depositedAt: string
  collectedAt: string | null
  status: 'deposited' | 'collected' | 'overdue'
}
```

**车位共享 (ParkingShare)**
```typescript
interface ParkingShare {
  id: string
  ownerId: string
  parkingSpotId: string
  availableFrom: string
  availableTo: string
  price: number
  renterId: string | null
  status: 'available' | 'rented' | 'expired'
}
```

**邻里需求 (MutualAidRequest)**
```typescript
interface MutualAidRequest {
  id: string
  publisherId: string
  title: string
  description: string
  location: string
  points: number
  distance: number
  status: 'open' | 'accepted' | 'completed'
  acceptorId: string | null
}
```

**社区活动 (Activity)**
```typescript
interface Activity {
  id: string
  title: string
  description: string
  organizerId: string
  location: string
  startTime: string
  endTime: string
  maxParticipants: number
  currentParticipants: number
  status: 'upcoming' | 'ongoing' | 'ended'
}
```

## 5. 目录结构

```
src/
├── components/          # 公共组件
│   ├── Layout/         # 布局组件（侧边栏、顶栏）
│   ├── Dashboard/      # 看板组件（统计卡片、图表）
│   └── Common/         # 通用组件（按钮、模态框等）
├── pages/              # 页面组件
│   ├── Login/          # 登录页
│   ├── Dashboard/      # 首页看板
│   ├── Residents/      # 住户管理
│   ├── Repair/         # 报修中心
│   ├── Visitor/        # 访客预约
│   ├── Express/        # 快递代收
│   ├── Parking/        # 车位共享
│   ├── MutualAid/      # 邻里互助
│   ├── Activities/     # 社区活动
│   └── Profile/        # 个人中心
├── stores/             # Zustand状态管理
├── mock/               # Mock数据
├── utils/              # 工具函数
├── App.tsx             # 根组件
└── main.tsx            # 入口文件
```
