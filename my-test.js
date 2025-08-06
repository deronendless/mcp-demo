#!/usr/bin/env node

/**
 * 自定义 MCP 测试脚本
 * 您可以修改这个文件来测试特定的功能
 */

import { MCPClientDemo } from './dist/client.js';

async function myCustomTest() {
  const client = new MCPClientDemo();
  
  try {
    await client.connect();
    console.log('🎯 开始自定义测试...');
    
    // 测试 1：创建您的工作目录
    await client.callTool('create_directory', { 
      path: './my-workspace' 
    });
    
    // 测试 2：创建一个项目文件
    await client.callTool('write_file', {
      path: './my-workspace/project.md',
      content: `# 我的项目

这是我通过 MCP 创建的第一个项目文件！

## 功能清单
- [x] 学习 MCP 基础概念
- [ ] 创建自定义工具
- [ ] 集成到 AI 应用

创建时间: ${new Date().toLocaleString('zh-CN')}`
    });
    
    // 测试 3：列出工作目录
    await client.callTool('list_directory', { 
      path: './my-workspace' 
    });
    
    // 测试 4：搜索 Markdown 文件
    await client.callTool('search_files', {
      pattern: '*.md',
      directory: './'
    });
    
    console.log('✅ 自定义测试完成！');
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
  } finally {
    await client.disconnect();
  }
}

myCustomTest();