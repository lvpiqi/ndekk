# 任务管理系统 - Next.js + Supabase + Vercel

基于 Next.js 14 + Supabase + Vercel 的现代化全栈任务管理系统。

## 🎯 技术栈

- **前端**: Next.js 14 (App Router) + React 18 + Ant Design 5
- **后端**: Next.js API Routes
- **数据库**: Supabase (PostgreSQL)
- **部署**: Vercel
- **实时通信**: Supabase Realtime

## ✨ 功能特点

- 📊 实时任务统计仪表板
- 📝 任务创建、查看、删除
- 👥 客户端状态监控
- 🔄 Supabase Realtime 实时更新
- 🎨 基于 Ant Design 的现代化 UI
- ☁️ Serverless 部署（Vercel）
- 🚀 自动扩展和全球 CDN

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd nextjs-web
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置 Supabase

#### 3.1 创建 Supabase 项目

1. 访问 [Supabase](https://supabase.com/)
2. 创建新项目
3. 等待数据库初始化完成

#### 3.2 执行数据库初始化脚本

1. 在 Supabase Dashboard 中，进入 SQL Editor
2. 复制 `supabase/schema.sql` 的内容
3. 执行 SQL 脚本

#### 3.3 获取 Supabase 凭证

在 Supabase Dashboard 的 Settings > API 中获取：
- Project URL
- anon/public key
- service_role key

### 4. 配置环境变量

复制 `.env.example` 为 `.env.local`:

```bash
cp .env.example .env.local
```

编辑 `.env.local`:

```env
# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# 应用配置
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 📦 部署到 Vercel

### 方法一：通过 Vercel CLI

1. 安装 Vercel CLI:
```bash
npm install -g vercel
```

2. 登录 Vercel:
```bash
vercel login
```

3. 部署:
```bash
vercel
```

4. 配置环境变量:
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
```

5. 生产部署:
```bash
vercel --prod
```

### 方法二：通过 Vercel Dashboard

1. 访问 [Vercel](https://vercel.com/)
2. 点击 "New Project"
3. 导入你的 Git 仓库
4. 配置环境变量：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. 点击 "Deploy"

### 方法三：一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-repo)

## 🏗️ 项目结构

```
nextjs-web/
├── src/
│   ├── app/
│   │   ├── api/              # API Routes
│   │   │   ├── tasks/        # 任务相关 API
│   │   │   └── clients/      # 客户端相关 API
│   │   ├── layout.tsx        # 根布局
│   │   ├── page.tsx          # 首页
│   │   └── globals.css       # 全局样式
│   ├── components/           # React 组件
│   │   ├── Dashboard.tsx     # 仪表板
│   │   ├── TaskList.tsx      # 任务列表
│   │   └── ClientList.tsx    # 客户端列表
│   └── lib/
│       └── supabase.ts       # Supabase 客户端
├── supabase/
│   └── schema.sql            # 数据库架构
├── public/                   # 静态资源
├── next.config.js            # Next.js 配置
├── vercel.json               # Vercel 配置
├── package.json
└── README.md
```

## 📡 API 文档

### 任务管理

#### GET /api/tasks
获取任务列表

Query参数:
- `status`: 任务状态 (pending/running/completed/failed)
- `client_id`: 客户端ID
- `limit`: 返回数量限制 (默认100)

#### POST /api/tasks
创建任务

Body:
```json
{
  "name": "任务名称",
  "description": "任务描述",
  "script": "Playwright脚本代码",
  "priority": 0
}
```

#### GET /api/tasks/:id
获取任务详情

#### PATCH /api/tasks/:id
更新任务

Body:
```json
{
  "status": "completed",
  "result": {},
  "error": null
}
```

#### DELETE /api/tasks/:id
删除任务

#### GET /api/tasks/:id/logs
获取任务日志

#### POST /api/tasks/:id/logs
添加任务日志

### 客户端管理

#### GET /api/clients
获取客户端列表

#### POST /api/clients
注册客户端

Body:
```json
{
  "id": "client-uuid",
  "name": "客户端名称"
}
```

#### POST /api/clients/:id/heartbeat
发送心跳

Body:
```json
{
  "status": "online"
}
```

## 🔄 Supabase Realtime

系统使用 Supabase Realtime 实现实时更新：

```typescript
// 订阅任务表变化
const subscription = supabase
  .channel('tasks_changes')
  .on('postgres_changes', { 
    event: '*', 
    schema: 'public', 
    table: 'tasks' 
  }, (payload) => {
    console.log('任务更新', payload);
  })
  .subscribe();
```

## 🔐 安全配置

### Supabase Row Level Security (RLS)

根据需求配置 RLS 策略：

```sql
-- 启用 RLS
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 创建策略（示例：允许所有操作）
CREATE POLICY "Allow all operations on tasks" 
ON tasks FOR ALL 
USING (true);
```

### 环境变量管理

⚠️ **重要**:
- `NEXT_PUBLIC_*` 变量会暴露到客户端
- `SUPABASE_SERVICE_ROLE_KEY` 仅在服务端使用
- 生产环境使用 Vercel 环境变量管理

## 🎨 自定义配置

### 修改轮询间隔

客户端轮询间隔在 `electron-client-nextjs/src/TaskClient.js` 中：

```javascript
// 心跳间隔（默认 10 秒）
this.heartbeatInterval = setInterval(async () => {
  // ...
}, 10000);

// 轮询间隔（默认 5 秒）
this.pollInterval = setInterval(async () => {
  // ...
}, 5000);
```

### 修改主题颜色

在 `src/app/layout.tsx` 中配置 Ant Design 主题：

```typescript
<ConfigProvider
  theme={{
    token: {
      colorPrimary: '#1890ff',
      // 其他主题配置
    },
  }}
>
  {children}
</ConfigProvider>
```

## 📊 性能优化

### Vercel 边缘函数

可以将某些 API 路由配置为边缘函数：

```typescript
export const runtime = 'edge';
```

### 数据库索引

确保已创建必要的索引（已包含在 `schema.sql` 中）：

```sql
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_client_id ON tasks(client_id);
```

### 缓存策略

配置 Next.js 缓存：

```typescript
// app/api/tasks/route.ts
export const revalidate = 0; // 禁用缓存
```

## 🐛 故障排除

### 数据库连接失败

1. 检查 Supabase 项目状态
2. 验证环境变量配置
3. 确认 service_role key 正确

### API 请求失败

1. 检查 Vercel 函数日志
2. 验证 API 路由路径
3. 检查 CORS 配置

### Realtime 不工作

1. 确认已执行 `ALTER PUBLICATION supabase_realtime ADD TABLE tasks;`
2. 检查 Supabase Realtime 服务状态
3. 验证订阅代码

## 📚 相关文档

- [Next.js 文档](https://nextjs.org/docs)
- [Supabase 文档](https://supabase.com/docs)
- [Vercel 文档](https://vercel.com/docs)
- [Ant Design 文档](https://ant.design/)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License


