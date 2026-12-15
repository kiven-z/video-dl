# Java Development Standards - Traditional Development

## 类的含义

> [!NOTE] 特别注意 Entity 的歧义
> - 在领域建模中，Entity 指业务实体。
> - 在 JPA 中，`@Entity` 指持久化实体；它可以承载领域行为，也可以只是数据库映射模型。Jakarta Persistence
>   规范并不要求它必须对应你架构中的“领域层”。
>   ([jakarta.ee](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html))
>   
>   **因此建议规定：**

> - 使用 MyBatis：持久化对象统一叫 `XxxPO`。
> - 使用 JPA 且领域、持久化分离：持久化对象统一叫 `XxxJpaEntity`，领域对象叫 `Xxx`。
> - 简单 JPA 项目：允许一个实体兼顾业务与持久化，但必须明确这是简化方案。
> - **不要同时创建字段完全一样、职责也完全一样的 `XxxPO`、`XxxDO`、`XxxEntity`。**

**以下命名属于建议的团队约定，不是 Java 强制标准。最重要的是同一个项目不要出现多套相互冲突的定义。**

> [!WARNING] DO 不再引入
> **新项目不建议单独引入**

| 类型         | 建议含义                               | 什么时候使用                                       | 示例                      | 建议位置                        |
|--------------|----------------------------------------|----------------------------------------------------|---------------------------|---------------------------------|
| **PO**       | Persistence Object，持久化对象         | 表结构映射、数据库读写                             | `WorkOrderPO`             | `infrastructure.persistence.po` |
| Entity       | 领域实体，有业务身份和行为             | 状态流转、业务规则、生命周期管理                   | `WorkOrder`               | `domain.model`                  |
| DO           | 容易与 Domain Object、Data Object 混淆 | **新项目不建议单独引入**；已有项目必须明确唯一含义 | 不新增 `WorkOrderDO`      | 按实际职责归类                  |
| Request      | HTTP 请求对象，本质是边界 DTO          | 接收前端输入和接口格式校验                         | `CreateWorkOrderRequest`  | `adapter.web.request`           |
| Response     | HTTP 响应对象，本质是边界 DTO          | 返回前端需要的字段                                 | `WorkOrderResponse`       | `adapter.web.response`          |
| DTO          | 跨模块或远程接口的数据契约             | 模块 API、RPC、外部系统调用                        | `WorkOrderSummaryDTO`     | `api.dto` 或外部适配器内部      |
| Command      | 应用用例的写操作输入                   | 创建、审批、下达、取消                             | `ReleaseWorkOrderCommand` | `application.command`           |
| Query        | 应用用例的查询输入                     | 分页、筛选、详情查询                               | `WorkOrderPageQuery`      | `application.query`             |
| Result       | 应用用例的输出                         | 返回应用层处理结果或查询投影                       | `WorkOrderDetailResult`   | `application.result`            |
| Value Object | 领域值对象，按值表达业务概念           | 重量、炉次号、时间区间、金额                       | `Weight`、`HeatNumber`    | `domain.model`                  |
| Event        | 已经发生的业务事实                     | 解耦后续处理、通知其他模块或系统                   | `WorkOrderReleasedEvent`  | 按事件种类分别放置              |
| **Enum**     | 有限状态或分类                         | 工单状态、工单类型等                               | `WorkOrderStatusEnum`     | `order.model.enums`             |

### PO、Entity、DO 如何选择

#### PO 说明

- PO 负责数据库映射。
- 允许包含 ORM 注解。
- 不包含审批、下达、库存扣减等业务流程。
- 不为了前端展示增加无关字段。
- 不作为 Controller 的请求参数或返回结果。
- 不作为跨模块 Service 方法的参数或返回值。

#### Entity 说明

- 一个业务对象由多张表的数据组成。
- 业务计算需要稳定的内部结构，不适合直接依赖数据库字段。
- 多个 Service 内部步骤需要共享同一个业务处理对象。
- 存在较复杂的业务状态或计算，而 PO 无法清晰表达。

### VO、Response、DTO 选择

> [!IMPORTANT]
> **目使用 Request 表示 HTTP 请求对象，使用 Response 表示 HTTP 响应数据对象**
> DTO 用于 Service 数据传递及跨模块交互，不等同于 HTTP 响应对象。
> 当 DTO 完全满足接口输出需求、不包含内部或敏感数据，且没有独立的接口演进要求时，允许直接作为响应数据，不重复创建同结构的
Response，直接使用 DTO 作为返回。
> 同一个接口不同时创建职责相同的 VO 和 Response

| 使用位置                                     | 默认选择         |
|----------------------------------------------|------------------|
| 跨模块 Service 调用                          | DTO              |
| Controller 的 HTTP 响应数据                  | Response         |
| HTTP 输出与 DTO 完全一致，且没有独立边界需求 | 允许直接复用 DTO |

- 使用 `Request` 并不强制要求使用 `Response`，但这组命名更直观、统一。
- 如果团队选择 VO 表示 View Object，也可以统一使用 `Request + VO`。
- **项目统一选择一套命名，不应由不同开发者随意选择。**

## 规定对象在各层之间如何流转

> [!NOTE]
> Service 可以调用其他 Service。跨模块调用必须依赖目标模块公开的 Service 接口，参数及返回值使用 DTO、Query
或明确的基础类型，不得依赖目标模块的 Mapper、ServiceImpl 和持久化对象。模块内部可按需使用 PO、Entity，但不得将其无意暴露为跨模块契约。跨模块
DTO 由提供方维护，业务规则由所属模块负责，模块依赖不得形成循环。

### 推荐标准路径

```mermaid
flowchart TD
    A[HTTP 请求] --> B[Request / Query]
    B --> C[Controller]
    C --> D[DTO / Query]
    D --> E[Service]
    E --> F[PO / 查询投影 DTO]
    F --> G[Mapper]
    G --> H[(数据库)]
```

### 返回方向

```mermaid
flowchart TD
    A[Mapper 返回 PO 或查询投影 DTO] --> B[Service 返回 DTO]
    B --> C[Controller 按需转换为 Response]
    C --> D["ApiResponse&lt;Response&gt;"]
```

### 具体规则如下

- Query 可以作为 Controller 和 Service 共用的查询条件，但必须保持简单、稳定，不包含 Servlet、HTTP Header、RequestContext 等
  Web 依赖。
- **写操作默认分开**：Request 表达接口输入，DTO 表达服务操作需要的数据。
- **查询条件允许复用 Query**：前提是其结构同时适合接口和服务。
- **输出优先使用 Response**：如果 DTO 与接口输出完全一致、没有敏感字段，且不存在独立演进需求，可以直接输出 DTO。

| 场景                             | 推荐对象                   | 说明                              |
|----------------------------------|----------------------------|-----------------------------------|
| HTTP 创建、修改请求              | Request                    | 表达接口输入、进行边界校验        |
| HTTP 分页、筛选请求              | Query                      | 表达查询条件                      |
| Controller 调用 Service 的写操作 | DTO                        | 与 HTTP 请求格式解耦              |
| Service 返回业务数据             | DTO                        | 不返回 PO                         |
| 跨模块调用                       | DTO、Query、ID 等明确参数  | 不传递 PO、Mapper 或 HTTP Request |
| Mapper 新增、更新                | PO 或专用参数对象          | 不使用 HTTP Request               |
| Mapper 简单查询                  | PO                         | 查询表记录                        |
| Mapper 联表、统计查询            | 专用查询 DTO               | 避免先组装 PO 再转换              |
| 对前端输出                       | Response，或满足条件的 DTO | 不直接暴露 PO                     |

## 业务模块目录

### 示例目录

```text
com.company.project.order
├── controller
│   └── WorkOrderController.java
│
├── service
│   ├── WorkOrderService.java
│   ├── WorkOrderReleaseService.java
│   └── impl
│       ├── WorkOrderServiceImpl.java
│       └── WorkOrderReleaseServiceImpl.java
│
├── mapper
│   └── WorkOrderMapper.java
│
├── model
│   ├── po
│   │   ├── WorkOrderPO.java
│   │   └── WorkOrderItemPO.java
│   │
│   ├── request
│   │   ├── CreateWorkOrderRequest.java
│   │   └── UpdateWorkOrderRequest.java
│   │
│   ├── response
│   │   ├── WorkOrderDetailResponse.java
│   │   └── WorkOrderPageResponse.java
│   │
│   ├── dto
│   │   ├── CreateWorkOrderDTO.java
│   │   ├── WorkOrderDetailDTO.java
│   │   └── WorkOrderSummaryDTO.java
│   │
│   ├── query
│   │   └── WorkOrderPageQuery.java
│   │
│   ├── enums
│   │   ├── WorkOrderStatusEnum.java
│   │   └── WorkOrderTypeEnum.java
│   │
│   └── event
│       └── WorkOrderReleasedEvent.java
│
├── converter
│   ├── WorkOrderWebConverter.java
│   └── WorkOrderModelConverter.java
│
└── listener
    └── WorkOrderNotificationListener.java
```

MyBatis XML 可以对应放置在：

```text
src/main/resources/mapper/order/WorkOrderMapper.xml
```

### Converter 说明

> [!NOTE] Converter
> - Converter 默认按业务对象聚合，复杂后按转换边界拆分；不按方法数量机械拆分。
> - `XxxConverter` → 按需拆成 `XxxWebConverter` 和 `XxxModelConverter`。

#### 业务对象 Converter

模块较小时，一个业务对象一个 Converter，示例如下：

```
settings
└── converter
    └── SettingsConverter.java
```

其中允许同时包含：

| 转换方向       | 方法命名示例       |
|----------------|--------------------|
| Request → DTO  | `toCreateDTO`      |
| DTO → Response | `toDetailResponse` |
| PO → DTO       | `toDetailDTO`      |
| DTO → PO       | `toPO`             |

**这些转换属于同一个业务对象，且结构简单时，放在一个类中是合理的。**

但“一个业务对象一个 Converter”不等于“一个模块只有一个 Converter”。如果 Settings 模块包含多个独立配置对象，可以直接按业务对象区分：

```
settings
└── converter
    ├── UserSettingsConverter.java
    ├── NotificationSettingsConverter.java
    └── SystemSettingsConverter.java
```

不要让 `SettingsConverter` 逐渐成为整个模块所有转换方法的集合。

#### 复杂后按转换边界拆分

当同一业务对象的转换明显分为不同职责时，推荐：

```
settings
└── converter
    ├── SettingsWebConverter.java
    └── SettingsModelConverter.java
```

| 转换类                         | 负责的转换                         | 推荐调用位置       |
|--------------------------------|------------------------------------|--------------------|
| `SettingsWebConverter`         | Request → DTO、DTO → Response      | Controller         |
| `SettingsModelConverter`       | PO ↔ DTO、可选内部 Entity ↔ DTO/PO | Service            |
| `SettingsEventConverter`，按需 | 业务数据 → Event                   | 发布事件的业务代码 |

## Event 和 Listener 放置

> [!NOTE]
> 事件定义放在产生该业务事实的模块，监听器放在处理该事实的模块
**事件对象规范：**

- 使用已经发生的事实命名，例如 `WorkOrderReleasedEvent`。
- 优先使用不可变结构。
- 包含业务 ID、必要快照和发生时间。
- 不携带 PO、Service、Mapper 或其他可变业务对象。
- 不把整张数据库记录复制进事件。
- 对于需要持久化或投递到消息系统的事件，增加唯一事件 ID，并定义版本兼容规则。

```
order
└── model
    └── event
        └── WorkOrderReleasedEvent.java

listener
└── production
    └── WorkOrderReleasedListener.java
	└── notification
	    └── WorkOrderReleasedNotificationListener.java
```

## 职责

- Bean Validation 注解可以用于边界校验，但**不能替代 Service 中的业务校验**，因为跨模块调用未必经过 Controller。
- Converter 不应该为了补充一个字段偷偷查询数据库；数据准备由 Service 完成。
- 事务边界放在 Service 的业务入口，而不是 Controller。
- 同一进程、同一事务管理器下的跨 Service 调用，可以按事务传播配置参与同一事务；远程调用或不同数据库不能默认视为原子事务。
- 防止将所有业务塞进一个 `WorkOrderServiceImpl`。当查询、下达、排产等能力明显独立时，可按能力拆分 Service。

| 位置       | 应负责                                         | 不应负责                                          |
|------------|------------------------------------------------|---------------------------------------------------|
| Controller | 接收请求、输入校验、调用 Service、组织响应     | SQL、业务状态流转、跨模块流程编排                 |
| Service    | 业务规则、流程协调、事务、调用其他模块 Service | HTTP 响应格式、直接操作其他模块 Mapper            |
| Mapper     | 数据访问、SQL、数据库查询映射                  | 审批规则、通知发送、业务流程                      |
| Converter  | 字段映射、明确且轻量的格式转换                 | 查数据库、调用 Service、权限判断、业务规则        |
| Listener   | 处理事件后的业务动作                           | 重复复制主流程、绕过模块 Service 直接改其他模块表 |
| Model      | 表达某类数据结构及必要的局部约束               | 随意注入 Service、承担完整业务流程                |
