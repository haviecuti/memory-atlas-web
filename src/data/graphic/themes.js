// 主题标签：用来把不同城市的作品串成“呼应”的网络。
// 这是一份草稿分类，可以随意增删、改名，works.js 里的 themes 字段引用这里的 id。

export const themes = [
  { id: 'transit', name: '交通与导视' },
  { id: 'grid', name: '字体与网格' },
  { id: 'stage', name: '电影与演出' },
  { id: 'public', name: '城市与公共' },
  { id: 'print', name: '书籍与杂志' },
  { id: 'experiment', name: '实验排印' },
  { id: 'painterly', name: '绘画性海报' },
]

export const themeById = Object.fromEntries(themes.map((t) => [t.id, t]))
