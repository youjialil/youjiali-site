# [youjiali.dev](https://youjiali.dev)

我是 youjiali，写 Go，研究数据库，也做一些小工具。

我把项目和手记放在这里。比如做 redis-lite，为什么先做单机，过期的键什么时候删，压测结果怎么复现。没测过的数字，先空着。

## Paper Kernel · Technical Press

我想把首页做成一张刚印出来的技术海报。纸有点粗，黑墨还没干，侧光扫过去，才看得见墨层的起伏。翻到项目档案，左页是朱红色的套印图和目录，右页是我做的东西。

封面只选三个项目，其余的都能在档案里找到。[设计规范](docs/design.md) 记录了纸张、光照和排版的细节。

## 本地运行

使用 Node.js 22。

```sh
npm ci
npm run dev
```

打开 [localhost:4173](http://localhost:4173)。手记写在 `content/posts/`，项目写在 `content/projects/`。运行 `npm run build` 生成静态站点，输出到 `public/`。
