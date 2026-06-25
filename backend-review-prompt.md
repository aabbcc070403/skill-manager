# Skill Manager 后端代码审核提示词

## 项目背景

Tauri v2 桌面应用后端，技术栈：Rust + Tauri v2 + serde + dirs + walkdir。
项目路径：`D:\Users\ZEQ12\skill-manager`
源码目录：`src-tauri/src/`

## 审核维度

### 1. Rust 类型安全与所有权

- 检查所有 `unwrap()` 调用，评估是否应替换为 `?` 或 `unwrap_or`/`unwrap_or_else`
- 检查 `unsafe` 块的使用（如有）
- 检查生命周期标注是否正确且必要
- 检查借用规则是否有违反风险
- 检查 `clone()` 是否过度使用（是否有更高效的借用方案）
- 检查 `String` vs `&str` 使用是否合理
- 检查 `Vec` 的容量是否可以预分配以减少重分配
- 检查 `Option` 和 `Result` 的处理是否完整（是否有未处理的 `None`/`Err`）

### 2. 错误处理

- 检查所有 `Result` 返回类型是否有合理的错误处理
- 检查 `map_err` 调用是否提供了有意义的错误信息
- 检查是否有 `panic!` 或 `todo!` 残留在生产代码中
- 检查错误信息是否包含足够的上下文（文件路径、操作名称等）
- 检查是否有错误被静默忽略（`let _ = ...`）
- 检查 Tauri 命令的错误返回格式是否一致

### 3. 文件系统操作

- 检查所有 `fs::read_dir`/`fs::read_to_string` 是否有错误处理
- 检查路径拼接是否使用 `PathBuf::join` 而非字符串拼接
- 检查是否有路径遍历安全风险（`..` 注入）
- 检查文件操作是否有权限错误处理
- 检查临时文件是否有清理机制
- 检查大文件读取是否有内存限制
- 检查符号链接处理是否正确（是否跟随、是否检测循环）

### 4. 并发与线程安全

- 检查是否有 `Mutex`/`RwLock` 使用，是否有死锁风险
- 检查 `Arc` 引用计数是否有循环引用
- 检查 Tauri 命令是否正确使用了 `async`
- 检查是否有阻塞主线程的长时间操作
- 检查文件 I/O 是否应该异步化

### 5. Tauri v2 特定

- 检查所有 `#[tauri::command]` 函数的参数类型是否可序列化
- 检查 `tauri::command` 返回类型是否正确（`Result<T, String>` 或自定义错误）
- 检查 `tauri::Manager` trait 的使用是否正确
- 检查窗口管理代码是否有内存泄漏
- 检查事件系统使用是否正确（emit/on 监听清理）
- 检查 `tauri.conf.json` 配置是否与代码一致
- 检查权限声明是否完整（capabilities/permissions）
- 检查 Tauri 插件使用是否正确

### 6. 序列化与反序列化

- 检查 serde 属性使用是否正确（rename, skip_serializing_if 等）
- 检查 JSON 解析是否有缺失字段的默认值处理
- 检查日期时间格式处理是否一致
- 检查 UTF-8 编码处理是否正确（特别是中文路径/内容）
- 检查大 JSON 文件解析是否有性能问题

### 7. 性能

- 检查文件扫描是否有缓存机制
- 检查重复计算是否可以 memo 化
- 检查字符串分配是否可以减少（`format!` vs `push_str`）
- 检查 `Vec` 操作是否可以预分配
- 检查正则表达式是否预编译
- 检查 JSON 序列化/反序列化是否有优化空间
- 检查目录遍历是否有并行化机会（`rayon`）

### 8. 安全

- 检查文件路径输入是否有验证（防止路径遍历）
- 检查是否有命令注入风险
- 检查敏感信息（API key、token）是否不应存储在前端
- 检查文件权限操作是否安全
- 检查日志中是否泄露敏感信息

### 9. 代码组织与可维护性

- 检查模块划分是否合理（scanner, classifier, parser, registry, exporter）
- 检查函数长度是否过长（>100 行应拆分）
- 检查是否有重复代码可以提取
- 检查命名是否符合 Rust 规范（snake_case for functions/variables, PascalCase for types）
- 检查文档注释是否完整（公共 API 必须有 `///` 注释）
- 检查测试覆盖是否充分

### 10. 依赖管理

- 检查 `Cargo.toml` 中的依赖版本是否有已知漏洞
- 检查是否有未使用的依赖
- 检查依赖版本是否过于宽松（应使用 `=x.y.z` 或 `~x.y.z`）
- 检查 `features` 使用是否精确（避免启用不需要的 feature）
- 检查 `dev-dependencies` 和 `dependencies` 分类是否正确

### 11. 测试

- 检查是否有单元测试覆盖核心逻辑
- 检查测试是否覆盖了错误路径
- 检查测试是否有适当的断言
- 检查测试是否独立（不依赖外部状态）
- 检查是否有集成测试覆盖 Tauri 命令

## 输出格式

请按以下格式输出审核结果：

```
## 后端审核报告

### 严重问题 (必须修复)
- [文件:行号] 问题描述 → 修复建议

### 中等问题 (建议修复)
- [文件:行号] 问题描述 → 修复建议

### 轻微问题 (可选修复)
- [文件:行号] 问题描述 → 修复建议

### 代码质量评分
- 类型安全: X/10
- 错误处理: X/10
- 文件系统安全: X/10
- 性能: X/10
- 代码组织: X/10
- 测试覆盖: X/10
- 总体: X/10
```

## 重点审核文件

按优先级排序：
1. `src-tauri/src/main.rs` — 入口与 Tauri 命令注册
2. `src-tauri/src/lib.rs` — 核心 Tauri 命令实现
3. `src-tauri/src/scanner.rs` — 文件系统扫描（最复杂、最危险）
4. `src-tauri/src/registry.rs` — 技能注册表管理
5. `src-tauri/src/classifier.rs` — 技能分类逻辑
6. `src-tauri/src/parser.rs` — SKILL.md 解析
7. `src-tauri/src/exporter.rs` — 导出功能
8. `src-tauri/src/types.rs` — 类型定义
9. `src-tauri/Cargo.toml` — 依赖配置
10. `src-tauri/tauri.conf.json` — Tauri 配置
11. `src-tauri/capabilities/default.json` — 权限声明
