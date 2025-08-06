# MCP 演示项目 - 学习 Model Context Protocol

这是一个完整的 MCP (Model Context Protocol) 演示项目，帮助您理解和学习 MCP 的核心概念和实际应用。

## 🎯 项目目标

通过这个项目，您将学会：
- MCP 的基本概念和工作原理
- 如何创建 MCP 服务器
- 如何实现 MCP 客户端
- MCP 工具系统的使用方法
- 实际的文件操作应用场景

## 🧠 什么是 MCP？

**Model Context Protocol (MCP)** 是一个开放标准，它定义了 AI 模型如何安全地连接到各种数据源和工具。MCP 解决了以下问题：

### 🔗 连接性问题
- AI 模型需要访问实时数据和外部工具
- 不同的工具和服务有不同的接口
- 需要一个统一的方式来集成各种资源

### 🛡️ 安全性问题
- 控制 AI 对系统资源的访问权限
- 提供安全的沙箱环境
- 确保操作的可审计性

### 🔄 标准化问题
- 避免每个工具都需要自定义集成
- 提供一致的接口规范
- 支持工具的可插拔架构

## 🏗️ MCP 架构

```
┌─────────────────┐    MCP Protocol    ┌─────────────────┐
│   AI 应用/客户端   │ ←───────────────→ │   MCP 服务器     │
│                │                   │                │
│ • 发送请求       │                   │ • 提供工具       │
│ • 处理响应       │                   │ • 执行操作       │
│ • 管理会话       │                   │ • 返回结果       │
└─────────────────┘                   └─────────────────┘
```

### 核心组件

1. **MCP 服务器** - 提供工具和资源的服务端
2. **MCP 客户端** - 消费工具和资源的客户端
3. **传输层** - 处理通信（stdio、HTTP等）
4. **工具系统** - 定义可调用的操作
5. **资源系统** - 提供访问数据的接口

## 📁 项目结构

```
mcp-demo/
├── src/
│   ├── index.ts          # MCP 服务器实现
│   └── client.ts         # MCP 客户端演示
├── dist/                 # 编译后的 JavaScript 文件
├── test-demo/            # 演示创建的测试文件
├── package.json          # 项目配置和依赖
├── tsconfig.json         # TypeScript 配置
└── README.md            # 本文档
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 编译项目

```bash
npm run build
```

### 3. 运行演示

```bash
npm test
```

### 4. 开发模式运行

```bash
# 运行服务器
npm run dev

# 或直接运行客户端演示
npm run test
```

## 🛠️ 功能演示

我们的 MCP 服务器提供以下文件操作工具：

### 📖 read_file
读取指定文件的内容
```typescript
await client.callTool({
  name: 'read_file',
  arguments: { path: './example.txt' }
});
```

### ✏️ write_file
写入内容到文件（会覆盖现有文件）
```typescript
await client.callTool({
  name: 'write_file',
  arguments: { 
    path: './example.txt',
    content: '这是文件内容'
  }
});
```

### 📁 create_directory
创建目录（支持递归创建）
```typescript
await client.callTool({
  name: 'create_directory',
  arguments: { path: './new-folder' }
});
```

### 📂 list_directory
列出目录中的所有文件和子目录
```typescript
await client.callTool({
  name: 'list_directory',
  arguments: { path: './' }
});
```

### 🔍 search_files
根据模式搜索文件
```typescript
await client.callTool({
  name: 'search_files',
  arguments: { 
    pattern: '*.txt',
    directory: './'
  }
});
```

### 📊 get_file_info
获取文件或目录的详细信息
```typescript
await client.callTool({
  name: 'get_file_info',
  arguments: { path: './example.txt' }
});
```

### 🗑️ delete_file
删除文件或目录
```typescript
await client.callTool({
  name: 'delete_file',
  arguments: { path: './example.txt' }
});
```

## 🔍 代码详解

### MCP 服务器实现 (`src/index.ts`)

我们的服务器继承了 MCP SDK 的 `Server` 类，主要包含：

1. **工具注册** - 在 `ListToolsRequestSchema` 处理器中定义所有可用工具
2. **工具执行** - 在 `CallToolRequestSchema` 处理器中实现具体功能
3. **错误处理** - 统一的错误处理和响应格式
4. **传输层** - 使用 stdio 进行进程间通信

### MCP 客户端实现 (`src/client.ts`)

客户端演示了如何：

1. **连接服务器** - 启动服务器进程并建立通信
2. **列出工具** - 获取服务器提供的所有工具
3. **调用工具** - 执行具体的文件操作
4. **处理响应** - 解析和显示操作结果

## 🎓 学习要点

### 1. MCP 协议基础
- **请求-响应模式** - 所有交互都是基于请求-响应的
- **JSON-RPC 2.0** - 底层通信协议
- **能力协商** - 客户端和服务器声明各自的能力

### 2. 工具系统
- **工具定义** - 使用 JSON Schema 定义输入参数
- **工具发现** - 客户端可以动态获取可用工具列表
- **参数验证** - 自动验证工具调用参数

### 3. 错误处理
- **标准错误码** - 使用 MCP 定义的错误码
- **错误传播** - 错误信息会从服务器传播到客户端
- **优雅降级** - 处理工具不可用的情况

### 4. 安全考虑
- **权限控制** - 服务器控制对资源的访问
- **输入验证** - 严格验证所有输入参数
- **沙箱环境** - 限制操作范围

## 🔧 扩展指南

### 添加新工具

1. 在 `ListToolsRequestSchema` 处理器中添加工具定义
2. 在 `CallToolRequestSchema` 处理器中实现工具逻辑
3. 更新类型定义和文档

示例 - 添加文件复制工具：

```typescript
// 在工具列表中添加
{
  name: 'copy_file',
  description: '复制文件',
  inputSchema: {
    type: 'object',
    properties: {
      source: { type: 'string', description: '源文件路径' },
      destination: { type: 'string', description: '目标文件路径' }
    },
    required: ['source', 'destination']
  }
}

// 在工具调用处理器中实现
case 'copy_file':
  return await this.copyFile(args.source, args.destination);
```

### 支持其他传输方式

MCP 支持多种传输方式：
- **stdio** - 进程间通信（当前使用）
- **HTTP** - RESTful API
- **WebSocket** - 实时双向通信

### 集成到 AI 应用

```typescript
// 在您的 AI 应用中使用
import { MCPClientDemo } from './src/client.js';

const client = new MCPClientDemo();
await client.connect();

// 让 AI 调用文件操作工具
const result = await client.callTool('read_file', { 
  path: './user-document.txt' 
});
```

## 🤝 实际应用场景

### 1. AI 代码助手
- 读取和分析代码文件
- 生成和修改代码
- 管理项目文件结构

### 2. 文档处理
- 自动化文档生成
- 内容提取和转换
- 批量文件处理

### 3. 数据分析
- 读取数据文件
- 生成分析报告
- 结果文件输出

### 4. 自动化运维
- 配置文件管理
- 日志文件分析
- 系统监控数据处理

## 📚 进阶学习

### 相关资源
- [MCP 官方文档](https://modelcontextprotocol.org/)
- [MCP SDK 文档](https://github.com/modelcontextprotocol/typescript-sdk)
- [MCP 规范](https://spec.modelcontextprotocol.org/)

### 建议练习
1. 添加更多文件操作工具（如文件复制、移动）
2. 实现文本处理工具（搜索、替换）
3. 创建 HTTP 传输的 MCP 服务器
4. 集成数据库操作工具
5. 实现安全权限控制

## ❓ 常见问题

### Q: MCP 与传统 API 有什么区别？
A: MCP 提供了标准化的工具发现和调用机制，支持动态能力协商，更适合 AI 应用的需求。

### Q: 如何确保 MCP 服务器的安全性？
A: 通过输入验证、权限控制、沙箱环境等多层安全机制。

### Q: MCP 支持哪些编程语言？
A: 目前官方提供 TypeScript/JavaScript 和 Python SDK，社区还有其他语言的实现。

### Q: 如何调试 MCP 通信？
A: 可以通过日志记录、错误处理和调试工具来跟踪 MCP 消息交换。

## 🎉 总结

通过这个演示项目，您已经学会了：
- MCP 的基本概念和工作原理
- 如何实现 MCP 服务器和客户端
- 文件操作工具的实际应用
- 扩展和定制 MCP 系统的方法

MCP 为 AI 应用提供了强大的工具集成能力，是构建智能应用的重要基础设施。继续探索和实践，您将发现更多令人兴奋的应用场景！

---

**祝您学习愉快！** 🚀

如果您有任何问题或建议，欢迎提出 issue 或贡献代码。