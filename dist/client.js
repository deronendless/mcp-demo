#!/usr/bin/env node
/**
 * MCP 客户端演示
 *
 * 这个文件展示了如何创建一个 MCP 客户端来与我们的文件操作服务器进行交互。
 * 通过这个示例，您可以了解：
 * 1. 如何连接到 MCP 服务器
 * 2. 如何列出可用的工具
 * 3. 如何调用服务器提供的工具
 * 4. 如何处理响应和错误
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { spawn } from 'child_process';
/**
 * MCP 客户端演示类
 */
class MCPClientDemo {
    client;
    transport = null;
    constructor() {
        this.client = new Client({
            name: 'file-operations-client',
            version: '1.0.0',
        }, {
            capabilities: {},
        });
    }
    /**
     * 连接到 MCP 服务器
     */
    async connect() {
        console.log('🔄 正在连接到 MCP 服务器...');
        // 启动服务器进程
        const serverProcess = spawn('node', ['dist/index.js'], {
            stdio: ['pipe', 'pipe', 'inherit'],
            cwd: process.cwd(),
        });
        // 创建传输层
        this.transport = new StdioClientTransport({
            command: 'node',
            args: ['dist/index.js'],
        });
        // 连接客户端
        await this.client.connect(this.transport);
        console.log('✅ 已连接到 MCP 服务器');
    }
    /**
     * 列出所有可用的工具
     */
    async listTools() {
        console.log('\n📋 获取可用工具列表...');
        const result = await this.client.listTools();
        console.log(`\n发现 ${result.tools.length} 个可用工具:`);
        result.tools.forEach((tool, index) => {
            console.log(`\n${index + 1}. ${tool.name}`);
            console.log(`   描述: ${tool.description}`);
            console.log(`   参数: ${JSON.stringify(tool.inputSchema.properties, null, 2)}`);
        });
    }
    /**
     * 演示文件操作
     */
    async demonstrateFileOperations() {
        console.log('\n🚀 开始演示文件操作...');
        try {
            // 1. 创建测试目录
            console.log('\n📁 创建测试目录...');
            await this.callTool('create_directory', { path: './test-demo' });
            // 2. 写入测试文件
            console.log('\n✏️  写入测试文件...');
            const testContent = `这是一个 MCP 演示文件
创建时间: ${new Date().toLocaleString('zh-CN')}

MCP (Model Context Protocol) 是一个开放标准，
它允许 AI 模型安全地连接到各种数据源和工具。

这个文件是通过 MCP 服务器创建的！`;
            await this.callTool('write_file', {
                path: './test-demo/demo.txt',
                content: testContent,
            });
            // 3. 读取文件内容
            console.log('\n📖 读取文件内容...');
            await this.callTool('read_file', { path: './test-demo/demo.txt' });
            // 4. 获取文件信息
            console.log('\n📊 获取文件信息...');
            await this.callTool('get_file_info', { path: './test-demo/demo.txt' });
            // 5. 列出目录内容
            console.log('\n📂 列出测试目录内容...');
            await this.callTool('list_directory', { path: './test-demo' });
            // 6. 搜索文件
            console.log('\n🔍 搜索 .txt 文件...');
            await this.callTool('search_files', {
                pattern: '*.txt',
                directory: './test-demo',
            });
            // 7. 创建另一个文件
            console.log('\n✏️  创建第二个测试文件...');
            await this.callTool('write_file', {
                path: './test-demo/info.md',
                content: `# MCP 演示信息

这是一个 Markdown 文件，展示了 MCP 服务器的文件操作能力。

## 功能特性

- 📖 读取文件
- ✏️  写入文件  
- 📁 创建目录
- 📂 列出目录
- 🔍 搜索文件
- 📊 获取文件信息
- 🗑️  删除文件

## 使用场景

MCP 可以用于：
1. AI 应用的文件管理
2. 自动化文档处理
3. 代码生成和分析
4. 数据处理管道

祝您学习愉快！`,
            });
            // 8. 再次列出目录
            console.log('\n📂 更新后的目录内容...');
            await this.callTool('list_directory', { path: './test-demo' });
            console.log('\n🎉 演示完成！您可以查看 ./test-demo 目录中创建的文件。');
            console.log('💡 提示：您可以运行 npm run test 来重复这个演示。');
        }
        catch (error) {
            console.error('\n❌ 演示过程中发生错误:', error);
        }
    }
    /**
     * 调用 MCP 工具的辅助方法
     */
    async callTool(name, args) {
        try {
            const result = await this.client.callTool({
                name,
                arguments: args,
            });
            console.log(`\n[${name}] 执行成功:`);
            if (result.content && Array.isArray(result.content)) {
                result.content.forEach((content) => {
                    if (content.type === 'text') {
                        console.log(content.text);
                    }
                });
            }
        }
        catch (error) {
            console.error(`\n[${name}] 执行失败:`, error);
            throw error;
        }
    }
    /**
     * 断开连接
     */
    async disconnect() {
        if (this.transport) {
            await this.client.close();
            console.log('\n👋 已断开 MCP 服务器连接');
        }
    }
    /**
     * 运行完整演示
     */
    async runDemo() {
        try {
            await this.connect();
            await this.listTools();
            await this.demonstrateFileOperations();
        }
        catch (error) {
            console.error('\n💥 演示失败:', error);
        }
        finally {
            await this.disconnect();
        }
    }
}
// 如果直接运行此文件，则启动演示
if (import.meta.url === `file://${process.argv[1]}`) {
    const demo = new MCPClientDemo();
    // 优雅地处理程序终止
    process.on('SIGINT', async () => {
        console.log('\n\n🛑 正在停止演示...');
        await demo.disconnect();
        process.exit(0);
    });
    // 运行演示
    demo.runDemo().catch((error) => {
        console.error('启动演示失败:', error);
        process.exit(1);
    });
}
export { MCPClientDemo };
//# sourceMappingURL=client.js.map