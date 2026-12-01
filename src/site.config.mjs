export const site = {
  url: 'https://youjiali.dev',
  name: 'youjiali',
  githubHandle: 'youjialil',
  role: 'Go 后端 / 全栈工程师',
  status: '2028 届 · 寻找 2027 暑期实习',
  description: 'youjiali 的个人站：Go 后端、基础设施与开发者工具。',
  email: 'hi@youjiali.dev',
  github: 'https://github.com/youjialil',
  locale: 'zh-CN',
  stack: ['Go', 'Rust', 'TypeScript'],
  nav: [
    { label: '~/', href: '/', match: 'home' },
    { label: '~/projects', href: '/projects/', match: 'projects' },
    { label: '~/writing', href: '/writing/', match: 'writing' },
    { label: '~/about', href: '/about/', match: 'about' },
    { label: '~/resume', href: '/resume/', match: 'resume' },
  ],
};

export const home = {
  tagline: 'Build reliable systems. Measure the tradeoffs.',
  description: '记录正在做的项目，以及协议、并发、持久化和可复现测量中的取舍。',
};

export const author = {
  name: 'youjiali',
  jobTitle: 'Go 后端 / 全栈工程师',
  description: 'Go 后端、基础设施与开发者工具。',
  sameAs: ['https://github.com/youjialil'],
};

export const resume = {
  summary:
    '2028 届开发者，正在把方向收敛到 Go 后端、基础设施与开发者工具。目前在做 redis-lite：一个用 Go 实现的 Redis 兼容服务器；接下来会用 Rust 写一个 HTTP 压测工具。寻找 2027 年暑期实习。',
  skills: [
    { label: 'Languages', items: ['Go', 'Rust', 'TypeScript', 'JavaScript'] },
    { label: 'Backend', items: ['HTTP', 'Redis protocol', 'Prometheus', 'Linux'] },
    { label: 'Tooling', items: ['Node.js', 'Git', 'Docker', 'GitHub Actions'] },
  ],
  education: {
    degree: '本科',
    graduation: '2028 届',
    school: '',
  },
};
