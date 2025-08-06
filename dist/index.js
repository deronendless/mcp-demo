#!/usr/bin/env node
/**
 * MCP Demo Server - 文件操作服务器
 *
 * 这是一个基于 Model Context Protocol (MCP) 的演示服务器，
 * 展示了如何创建一个提供文件操作功能的 MCP 服务器。
 *
 * MCP 是什么？
 * Model Context Protocol (MCP) 是一个开放标准，允许 AI 模型
 * 安全地连接到各种数据源和工具。它定义了一个统一的接口，
 * 让 AI 应用能够访问文件系统、数据库、API 等资源。
 */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, McpError, } from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs-extra';
import path from 'path';
import { glob } from 'glob';
/**
 * MCP 服务器类
 * 这个类封装了所有 MCP 相关的功能
 */
class FileOperationsMCPServer {
    server;
    name = 'file-operations-server';
    version = '1.0.0';
    constructor() {
        // 创建 MCP 服务器实例
        this.server = new Server({
            name: this.name,
            version: this.version,
        }, {
            capabilities: {
                tools: {}, // 声明我们提供工具功能
            },
        });
        this.setupToolHandlers();
        this.setupErrorHandling();
    }
    /**
     * 设置工具处理器
     * 这里定义了我们的 MCP 服务器提供的所有工具
     */
    setupToolHandlers() {
        // 注册工具列表处理器
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            return {
                tools: [
                    {
                        name: 'read_file',
                        description: '读取文件内容',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                path: {
                                    type: 'string',
                                    description: '要读取的文件路径',
                                },
                            },
                            required: ['path'],
                        },
                    },
                    {
                        name: 'write_file',
                        description: '写入文件内容（会覆盖现有文件）',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                path: {
                                    type: 'string',
                                    description: '要写入的文件路径',
                                },
                                content: {
                                    type: 'string',
                                    description: '要写入的文件内容',
                                },
                            },
                            required: ['path', 'content'],
                        },
                    },
                    {
                        name: 'list_directory',
                        description: '列出目录中的文件和子目录',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                path: {
                                    type: 'string',
                                    description: '要列出的目录路径',
                                },
                            },
                            required: ['path'],
                        },
                    },
                    {
                        name: 'create_directory',
                        description: '创建目录（递归创建）',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                path: {
                                    type: 'string',
                                    description: '要创建的目录路径',
                                },
                            },
                            required: ['path'],
                        },
                    },
                    {
                        name: 'delete_file',
                        description: '删除文件或目录',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                path: {
                                    type: 'string',
                                    description: '要删除的文件或目录路径',
                                },
                            },
                            required: ['path'],
                        },
                    },
                    {
                        name: 'search_files',
                        description: '根据文件名模式搜索文件',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                pattern: {
                                    type: 'string',
                                    description: '搜索模式（支持通配符，如 *.txt）',
                                },
                                directory: {
                                    type: 'string',
                                    description: '搜索的根目录，默认为当前目录',
                                    default: '.',
                                },
                            },
                            required: ['pattern'],
                        },
                    },
                    {
                        name: 'get_file_info',
                        description: '获取文件或目录的详细信息',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                path: {
                                    type: 'string',
                                    description: '文件或目录路径',
                                },
                            },
                            required: ['path'],
                        },
                    },
                ],
            };
        });
        // 注册工具调用处理器
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                if (!args || typeof args !== 'object') {
                    throw new McpError(ErrorCode.InvalidParams, '工具参数无效');
                }
                switch (name) {
                    case 'read_file':
                        return await this.readFile(args.path);
                    case 'write_file':
                        return await this.writeFile(args.path, args.content);
                    case 'list_directory':
                        return await this.listDirectory(args.path);
                    case 'create_directory':
                        return await this.createDirectory(args.path);
                    case 'delete_file':
                        return await this.deleteFile(args.path);
                    case 'search_files':
                        return await this.searchFiles(args.pattern, args.directory || '.');
                    case 'get_file_info':
                        return await this.getFileInfo(args.path);
                    default:
                        throw new McpError(ErrorCode.MethodNotFound, `未知的工具: ${name}`);
                }
            }
            catch (error) {
                if (error instanceof McpError) {
                    throw error;
                }
                throw new McpError(ErrorCode.InternalError, `执行工具 ${name} 时发生错误: ${error}`);
            }
        });
    }
    /**
     * 设置错误处理
     */
    setupErrorHandling() {
        this.server.onerror = (error) => console.error('[MCP 错误]', error);
        process.on('SIGINT', async () => {
            await this.server.close();
            process.exit(0);
        });
    }
    /**
     * 读取文件
     */
    async readFile(filePath) {
        try {
            const absolutePath = path.resolve(filePath);
            const content = await fs.readFile(absolutePath, 'utf8');
            return {
                content: [
                    {
                        type: 'text',
                        text: `文件内容 (${absolutePath}):\n\n${content}`,
                    },
                ],
            };
        }
        catch (error) {
            throw new McpError(ErrorCode.InternalError, `无法读取文件 ${filePath}: ${error}`);
        }
    }
    /**
     * 写入文件
     */
    async writeFile(filePath, content) {
        try {
            const absolutePath = path.resolve(filePath);
            // 确保目录存在
            await fs.ensureDir(path.dirname(absolutePath));
            await fs.writeFile(absolutePath, content, 'utf8');
            return {
                content: [
                    {
                        type: 'text',
                        text: `文件已成功写入: ${absolutePath}`,
                    },
                ],
            };
        }
        catch (error) {
            throw new McpError(ErrorCode.InternalError, `无法写入文件 ${filePath}: ${error}`);
        }
    }
    /**
     * 列出目录内容
     */
    async listDirectory(dirPath) {
        try {
            const absolutePath = path.resolve(dirPath);
            const items = await fs.readdir(absolutePath);
            const details = await Promise.all(items.map(async (item) => {
                const itemPath = path.join(absolutePath, item);
                const stats = await fs.stat(itemPath);
                return {
                    name: item,
                    type: stats.isDirectory() ? '目录' : '文件',
                    size: stats.isFile() ? stats.size : undefined,
                    modified: stats.mtime.toISOString(),
                };
            }));
            const output = details
                .map((item) => `${item.type === '目录' ? '📁' : '📄'} ${item.name}${item.size !== undefined ? ` (${item.size} 字节)` : ''} - 修改时间: ${new Date(item.modified).toLocaleString('zh-CN')}`)
                .join('\n');
            return {
                content: [
                    {
                        type: 'text',
                        text: `目录内容 (${absolutePath}):\n\n${output}`,
                    },
                ],
            };
        }
        catch (error) {
            throw new McpError(ErrorCode.InternalError, `无法列出目录 ${dirPath}: ${error}`);
        }
    }
    /**
     * 创建目录
     */
    async createDirectory(dirPath) {
        try {
            const absolutePath = path.resolve(dirPath);
            await fs.ensureDir(absolutePath);
            return {
                content: [
                    {
                        type: 'text',
                        text: `目录已创建: ${absolutePath}`,
                    },
                ],
            };
        }
        catch (error) {
            throw new McpError(ErrorCode.InternalError, `无法创建目录 ${dirPath}: ${error}`);
        }
    }
    /**
     * 删除文件或目录
     */
    async deleteFile(filePath) {
        try {
            const absolutePath = path.resolve(filePath);
            await fs.remove(absolutePath);
            return {
                content: [
                    {
                        type: 'text',
                        text: `已删除: ${absolutePath}`,
                    },
                ],
            };
        }
        catch (error) {
            throw new McpError(ErrorCode.InternalError, `无法删除 ${filePath}: ${error}`);
        }
    }
    /**
     * 搜索文件
     */
    async searchFiles(pattern, directory) {
        try {
            const searchPath = path.resolve(directory);
            const searchPattern = path.join(searchPath, pattern);
            const files = await glob(searchPattern);
            if (files.length === 0) {
                return {
                    content: [
                        {
                            type: 'text',
                            text: `在 ${searchPath} 中未找到匹配模式 "${pattern}" 的文件`,
                        },
                    ],
                };
            }
            const relativeFiles = files.map(file => path.relative(process.cwd(), file));
            return {
                content: [
                    {
                        type: 'text',
                        text: `找到 ${files.length} 个文件匹配模式 "${pattern}":\n\n${relativeFiles.join('\n')}`,
                    },
                ],
            };
        }
        catch (error) {
            throw new McpError(ErrorCode.InternalError, `搜索文件时发生错误: ${error}`);
        }
    }
    /**
     * 获取文件信息
     */
    async getFileInfo(filePath) {
        try {
            const absolutePath = path.resolve(filePath);
            const stats = await fs.stat(absolutePath);
            const info = {
                路径: absolutePath,
                类型: stats.isDirectory() ? '目录' : '文件',
                大小: stats.isFile() ? `${stats.size} 字节` : '不适用',
                创建时间: stats.birthtime.toLocaleString('zh-CN'),
                修改时间: stats.mtime.toLocaleString('zh-CN'),
                访问时间: stats.atime.toLocaleString('zh-CN'),
                权限: '0' + (stats.mode & parseInt('777', 8)).toString(8),
            };
            const output = Object.entries(info)
                .map(([key, value]) => `${key}: ${value}`)
                .join('\n');
            return {
                content: [
                    {
                        type: 'text',
                        text: `文件信息:\n\n${output}`,
                    },
                ],
            };
        }
        catch (error) {
            throw new McpError(ErrorCode.InternalError, `无法获取文件信息 ${filePath}: ${error}`);
        }
    }
    /**
     * 启动服务器
     */
    async start() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error(`MCP 文件操作服务器已启动 (${this.name} v${this.version})`);
    }
}
// 启动服务器
if (import.meta.url === `file://${process.argv[1]}`) {
    const server = new FileOperationsMCPServer();
    server.start().catch((error) => {
        console.error('启动服务器失败:', error);
        process.exit(1);
    });
}
export { FileOperationsMCPServer };
//# sourceMappingURL=index.js.map