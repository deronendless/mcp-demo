# MCP 工具使用示例

## 1. read_file - 读取文件
```javascript
await client.callTool('read_file', {
  path: './example.txt'
});
```

## 2. write_file - 写入文件
```javascript
await client.callTool('write_file', {
  path: './new-file.txt',
  content: '这是文件内容'
});
```

## 3. list_directory - 列出目录
```javascript
await client.callTool('list_directory', {
  path: './'
});
```

## 4. create_directory - 创建目录
```javascript
await client.callTool('create_directory', {
  path: './new-folder'
});
```

## 5. delete_file - 删除文件/目录
```javascript
await client.callTool('delete_file', {
  path: './unwanted-file.txt'
});
```

## 6. search_files - 搜索文件
```javascript
await client.callTool('search_files', {
  pattern: '*.js',
  directory: './src'
});
```

## 7. get_file_info - 获取文件信息
```javascript
await client.callTool('get_file_info', {
  path: './example.txt'
});
```

## 实际使用场景

### 文档管理
- 批量处理 Markdown 文件
- 自动生成目录结构
- 内容提取和转换

### 代码助手
- 读取和分析代码文件
- 自动生成项目文档
- 代码文件重构

### 数据处理
- 处理 CSV/JSON 数据文件
- 批量文件操作
- 日志文件分析