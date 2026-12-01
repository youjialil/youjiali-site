---
title: redis-lite
slug: redis-lite
status: 规格完成
statusTone: planning
summary: 用 Go 写一个可验证的 Redis 兼容服务器：RESP、TTL、AOF、并发与基准。
language: Go
year: 2027
metric: 待测量 · Redis 7 同机 QPS / p50 / p99 / 内存
order: 1
updated: 2026-12-01
---

## 问题

Redis 的协议、持久化和过期策略都很适合用来练习后端系统设计。但“照着教程写一个 KV”没有说服力，招聘方也无法判断完成度。

这个项目的目标不是复刻 Redis 的全部功能，而是做一个**边界清楚、可以被验证**的兼容子集：客户端能用 `redis-cli` 连上，常用命令能跑，崩溃后数据能恢复，性能有可复现的基准。

## 范围

- RESP2 / RESP3 协议解析，支持 pipelining。
- 50+ 命令：string、hash、list、set、zset、expiry、pub/sub、INFO。
- TTL：惰性删除 + 定期删除。
- 持久化：AOF + 快照 + 崩溃恢复测试。
- 并发：分片存储，`go test -race` 干净。
- 可观测性：Prometheus 指标 + pprof。
- 交付：Docker 一条命令启动，GitHub Actions CI。

## 非目标

明确不做：

- Cluster。
- Lua。
- MULTI / EXEC。
- Streams。
- Modules。
- 公网可写实例。

这些不是“以后再说”的模糊承诺，而是当前版本不进入范围。单机做深，比伪分布式可信。

## 架构

```text
redis-cli / client
       │  RESP
       ▼
  TCP server
       │
  command dispatch
       │
  sharded store ──── TTL
       │
  AOF / snapshot
```

关键决策：

1. **先协议，后数据结构。** 协议解析和命令分发打通之后，再加数据类型，避免一开始就写一个巨大的 switch。
2. **分片存储而不是全局锁。** 每个分片独立加锁，先保证正确，再用基准决定是否需要更细的优化。
3. **AOF 优先于 RDB。** AOF 更容易验证“写入后崩溃能否恢复”，适合先建立正确性基线。

## 验收

| 项 | 目标 |
|---|---|
| 命令 | 50+ |
| 并发 | `go test -race` 干净 |
| 恢复 | 写入、杀进程、重启、数据仍在 |
| 交付 | `docker run` 后 `redis-cli` 可连 |
| 基准 | 与 Redis 7 同机对比，记录 QPS、p50/p99、内存 |
| 文档 | README 有架构图、命令列表、已知缺陷 |

基准数据会在第一个可运行版本发布后公布。在这之前，这个页面只写范围和验收标准，不写预测数字。

## 进度

- 2026-12-01：规格完成，项目页上线。
- 下一步：RESP 解析器 + TCP server + `PING` / `SET` / `GET`。
- MVP 目标：2027-02。
