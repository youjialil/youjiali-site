---
title: loadr
slug: loadr
status: 计划中
statusTone: planning
summary: 用 Rust 写一个 HTTP 压测 CLI：keep-alive、并发、限速、HDR 直方图与可复现报告。
language: Rust
year: 2027
metric: 待测量 · 单机 HTTP 吞吐 / p99 / HDR
order: 2
updated: 2026-12-01
---

## 问题

`wrk` 和 `hey` 已经很好用，但压测结果经常缺少上下文：压测器自身开销是多少、连接是否复用、延迟分布是否被平均值掩盖。

这个项目有两个目的：

1. 用 Rust 练习异步网络、背压和性能测量。
2. 做一个输出可复现、能解释自身开销的 HTTP 压测工具。

## 范围

- HTTP/1.1 + HTTPS（rustls）。
- keep-alive、并发、限速、按时长 / 请求数压测。
- HDR 直方图：p50 / p90 / p99 / p999。
- JSON 输出，便于对比和归档。
- 与 `wrk` / `hey` 做同机对比，写清测试方法。
- CI + release 二进制。

## 非目标

- HTTP/2。
- 分布式压测。
- GUI。
- 公开压测服务。

## 输出格式

计划中的终端输出：

```text
$ loadr -c 64 -d 30s https://example.com
requests:  1240000
duration:  30.0s
rps:       41333
latency:   p50 1.2ms  p90 2.8ms  p99 8.4ms  p999 21.0ms
errors:    0
```

这些是格式示例，不是实测数据。真实基准会在工具完成后公布，并附上机器配置、目标服务、连接数和测量方法。

## 顺序

`loadr` 排在 `redis-lite` 之后。原因很直接：2027 年 3 月之前，第一优先级是拿到暑期实习面试；`redis-lite` 的 MVP 和站点比第二个项目更关键。

## 验收

| 项 | 目标 |
|---|---|
| 协议 | HTTP/1.1 + TLS，keep-alive |
| 统计 | p50 / p90 / p99 / p999 + JSON |
| 对比 | 与 wrk / hey 同机、同参数、同目标 |
| 交付 | release 二进制 + README |
| 文档 | 解释压测器自身开销与测量误差 |
