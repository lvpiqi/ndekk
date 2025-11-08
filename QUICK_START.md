# 快速启动指南 - Next.js 版本

## 🚀 5 分钟快速部署

### 第一步：Supabase (2 分钟)

1. **创建项目**
   - 访问 https://supabase.com/
   - 点击 "New Project"
   - 填写项目名称和密码
   - 等待初始化完成

2. **初始化数据库**
   - 进入 SQL Editor
   - 复制粘贴 `supabase/schema.sql` 内容
   - 点击 "Run"

3. **获取 API 密钥**
   - Settings > API
   - 复制 Project URL 和两个 API Key

### 第二步：Vercel (2 分钟)

1. **推送代码到 GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/your-username/your-repo.git
   git push -u origin main
   ```

2. **部署到 Vercel**
   - 访问 https://vercel.com/
   - Import Git Repository
   - 选择你的仓库
   - Root Directory: `nextjs-web`
   - 添加环境变量：
     * `NEXT_PUBLIC_SUPABASE_URL`
     * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     * `SUPABASE_SERVICE_ROLE_KEY`
   - 点击 Deploy

### 第三步：客户端 (1 分钟)

```bash
cd electron-client-nextjs
npm install
npx playwright install chromium
npm run dev
```

在界面中输入你的 Vercel URL，点击连接。

## ✅ 完成！

现在你可以：
1. 访问 Vercel URL 查看 Web 管理界面
2. 在客户端创建并执行任务
3. 实时查看任务状态

## 📚 更多信息

- 详细部署指南: [DEPLOYMENT.md](../DEPLOYMENT.md)
- 完整文档: [README.md](./README.md)
- 任务脚本示例: [task-scripts.md](../examples/task-scripts.md)


