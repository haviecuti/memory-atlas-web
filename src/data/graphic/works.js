// 作品数据：一件作品一条，内容取自《网站与艺术策展》文档。
// start / end：时间轴上用的年份（年代写法如 1950s 换算成 1950–1959）。
// year：页面上显示的原文年份写法。
// images：public/works/ 里的图片文件名。
// themes：主题标签，见 themes.js。

export const works = [
  // 1. 纽约
  {
    id: 'ny-1', city: 'ny', title: 'I ♥ NY 标识', year: '1977', start: 1977, end: 1977,
    designer: 'Milton Glaser',
    desc: 'Glaser 在出租车后座用红色蜡笔在信封上随手画出，现藏 MoMA。',
    images: ['ny-1.jpg'], themes: ['public'],
  },
  {
    id: 'ny-2', city: 'ny', title: '纽约地铁导视系统与线路图', year: '1966–1972', start: 1966, end: 1972,
    designer: 'Massimo Vignelli / Unimark',
    desc: '交通信息设计，网格与 Helvetica 的纽约实践。',
    images: ['ny-2.jpg', 'ny-2b.jpg'], themes: ['transit', 'grid'],
  },
  {
    id: 'ny-3', city: 'ny', title: 'New Alphabet 字体', year: '1967', start: 1967, end: 1967,
    designer: 'Wim Crouwel',
    desc: '为早期计算机排字设计的极端字体，只由水平和垂直线构成，后被 Joy Division 专辑《Substance》封面重用。',
    images: ['ny-3.jpg'], themes: ['grid', 'experiment'],
  },
  {
    id: 'ny-4', city: 'ny', title: '第五届纽约电影节海报', year: '1967', start: 1967, end: 1967,
    designer: 'Andy Warhol',
    desc: '纽约电影节从 1963 年创办起就有艺术家为历届做海报。索尔·巴斯把胶片画成手提包，利希滕斯坦用粗黑边和色块，妮基让电影画面从人物头顶升起，丁格利让手写字和线描叠在一起。',
    images: ['ny-4.jpg'], themes: ['stage'],
  },

  // 2. 伦敦
  {
    id: 'lon-1', city: 'lon', title: '伦敦地铁线路图', year: '1933', start: 1933, end: 1933,
    designer: 'Harry Beck',
    desc: '用拓扑替代地理，线路只走水平、垂直和 45°/90° 对角线，1933 年首次官方发行。',
    images: ['lon-1.jpg'], themes: ['transit'],
  },
  {
    id: 'lon-2', city: 'lon', title: 'Johnston 字体', year: '1916', start: 1916, end: 1916,
    designer: 'Edward Johnston',
    desc: '为伦敦地铁设计的无衬线企业字体，先于 Beck 地图定义了 Underground 的视觉身份。',
    images: ['lon-2.jpg'], themes: ['transit', 'grid'],
  },
  {
    id: 'lon-3', city: 'lon', title: '英国道路标识系统', year: '1960s', start: 1960, end: 1969,
    designer: 'Jock Kinneir & Margaret Calvert',
    desc: '字体、颜色、箭头、象形符号的系统化设计，1965 年起在全英 A 级公路统一使用。',
    images: ['lon-3.jpg'], themes: ['transit', 'public'],
  },

  // 3. 阿姆斯特丹
  {
    id: 'ams-1', city: 'ams', title: '《Vormgevers》海报', year: '1968', start: 1968, end: 1968,
    designer: 'Wim Crouwel',
    desc: '为 Stedelijk 博物馆“设计师”展所作，版面完全建立在博物馆视觉系统的网格之上。',
    images: ['ams-1.jpg'], themes: ['grid'],
  },
  {
    id: 'ams-2', city: 'ams', title: '《SHV Think Book 1896–1996》', year: '1996', start: 1996, end: 1996,
    designer: 'Irma Boom',
    desc: '当代书籍设计与编辑平面。',
    images: ['ams-2.jpg'], themes: ['print'],
  },

  // 4. 华沙
  {
    id: 'waw-1', city: 'waw', title: '戏剧 / 电影海报', year: '1940s–1950s', start: 1940, end: 1959,
    designer: 'Henryk Tomaszewski',
    desc: '拒绝商业广告逻辑，用绘画性、幽默和诗意做海报，奠定“波兰海报学派”的国际声誉。',
    images: ['waw-1a.jpg', 'waw-1b.jpg', 'waw-1c.jpg'], themes: ['stage', 'painterly'],
  },
  {
    id: 'waw-2', city: 'waw', title: '《水中刀》电影海报', year: '1962', start: 1962, end: 1962,
    designer: 'Jan Lenica',
    desc: '为罗曼·波兰斯基电影所作，不依赖剧照，以独立的图形语言表达电影气质。',
    images: ['waw-2.jpg'], themes: ['stage', 'painterly'],
  },
  {
    id: 'waw-3', city: 'waw', title: '戏剧 / 电影海报《爱中的女巫》', year: '1960s–1970s', start: 1960, end: 1979,
    designer: 'Franciszek Starowieyski',
    desc: '怪诞、装饰性，波兰海报的另一极。',
    images: ['waw-3.jpg'], themes: ['stage', 'painterly'],
  },

  // 5. 苏黎世 / 巴塞尔
  {
    id: 'zrh-1', city: 'zrh', title: 'Tonhalle 音乐厅海报', year: '1953', start: 1953, end: 1953,
    designer: 'Josef Müller-Brockmann',
    desc: '国际主义风格的核心样本：数学网格、无衬线字体、不对称版面，把“秩序”翻译为音乐的视觉对应。',
    images: ['zrh-1.jpg'], themes: ['grid', 'stage'],
  },
  {
    id: 'zrh-2', city: 'zrh', title: '巴塞尔城市剧院 / 展览海报', year: '1950s–1960s', start: 1950, end: 1969,
    designer: 'Armin Hofmann',
    desc: '巴塞尔学派，黑白对比。',
    images: ['zrh-2.jpg'], themes: ['grid', 'stage'],
  },
  {
    id: 'zrh-3', city: 'zrh', title: '《TM》杂志封面与实验排版', year: '1970s–1980s', start: 1970, end: 1989,
    designer: 'Wolfgang Weingart',
    desc: '新浪潮 / 后现代排印。',
    images: ['zrh-3.jpg'], themes: ['print', 'experiment'],
  },

  // 6. 德绍
  {
    id: 'des-1', city: 'des', title: '包豪斯新校舍落成海报（Richtfest Bauhaus Neubau）', year: '1926', start: 1926, end: 1926,
    designer: 'Herbert Bayer',
    desc: '为德绍新校舍封顶仪式所作的石版印刷海报，字体与建筑语言同构。',
    images: ['des-1.jpg'], themes: ['grid'],
  },
  {
    id: 'des-2', city: 'des', title: '包豪斯丛书封面 / 版式', year: '1925–1930', start: 1925, end: 1930,
    designer: 'Moholy-Nagy 等（Bauhausdruck）',
    desc: '书籍作为平面设计载体，字体、网格、图像关系在这里被重新定义。',
    images: ['des-2.jpg'], themes: ['grid', 'print'],
  },

  // 7. 巴黎
  {
    id: 'par-1', city: 'par', title: '黑猫夜总会巡演海报（Le Chat Noir）', year: '1896', start: 1896, end: 1896,
    designer: 'Théophile-Alexandre Steinlen',
    desc: '巴黎蒙马特夜生活的标志性黑猫形象，新艺术运动时期最常被复刻的海报之一。',
    images: ['par-1.jpg'], themes: ['stage', 'painterly'],
  },
  {
    id: 'par-2', city: 'par', title: '红磨坊海报《Moulin Rouge: La Goulue》', year: '1891', start: 1891, end: 1891,
    designer: 'Henri de Toulouse-Lautrec',
    desc: '康康舞者的黑色剪影与黄色灯光，把歌舞厅海报推成现代平面海报的鼻祖。',
    images: ['par-2.jpg'], themes: ['stage', 'painterly'],
  },
  {
    id: 'par-3', city: 'par', title: '诺曼底号邮轮海报（Normandie）', year: '1935', start: 1935, end: 1935,
    designer: 'A.M. Cassandre',
    desc: '仰视巨轮、海鸥与装饰性字体，装饰艺术与现代广告海报的巅峰样本。',
    images: ['par-3.jpg'], themes: ['painterly', 'transit'],
  },

  // 8. 东京
  {
    id: 'tyo-1', city: 'tyo', title: '1964 东京奥运会标志与官方海报', year: '1961 / 1964', start: 1961, end: 1964,
    designer: '龟仓雄策 / 日本设计中心',
    desc: '官方海报全部由龟仓雄策设计，采用多色照相制版，凸显日本印刷技术，获米兰海报图形奖。',
    images: ['tyo-1.jpg'], themes: ['public'],
  },
  {
    id: 'tyo-2', city: 'tyo', title: '1964 东京奥运会“旭日与奥运五环”海报', year: '1964', start: 1964, end: 1964,
    designer: '龟仓雄策',
    desc: '将奥运徽章与国旗红日做简洁而动态的重释，印量约 10 万份，是亚洲体育赛事视觉系统的起点。',
    images: ['tyo-2.jpg'], themes: ['public', 'grid'],
  },
  {
    id: 'tyo-3', city: 'tyo', title: '拼贴 / 迷幻海报系列', year: '1960s', start: 1960, end: 1969,
    designer: '横尾忠则',
    desc: '日本波普、地下文化与拼贴排印的混合体，战后日本平面最躁动的一支。',
    images: ['tyo-3.jpg'], themes: ['experiment', 'painterly'],
  },

  // 9. 哈瓦那
  {
    id: 'hav-1', city: 'hav', title: '《Todos con Viet Nam》（所有人与越南同在）', year: '约 1971', start: 1971, end: 1971,
    designer: 'Alfredo Rostgaard',
    desc: '古巴革命艺术的标志性作品，为“国际声援越南周”设计。大胆使用红色背景和同心圆构图，视觉冲击力极强，是古巴声援第三世界反帝运动的视觉宣言。',
    images: ['hav-1.jpg'], themes: ['public'],
  },
  {
    id: 'hav-2', city: 'hav', title: '《我是古巴》海报', year: '1964', start: 1964, end: 1964,
    designer: 'René Portocarrero / ICAIC',
    desc: '古巴电影学院（ICAIC）黄金时代的代表作，视觉上充满革命的激情与加勒比的热烈。古巴版约 1990 年代重印。',
    images: ['hav-2.jpg'], themes: ['stage', 'painterly'],
  },
  {
    id: 'hav-3', city: 'hav', title: 'OSPAAAL 国际团结海报系列', year: '1966–1980s', start: 1966, end: 1989,
    designer: 'Alfredo Rostgaard / OSPAAAL',
    desc: '古巴成立的亚非拉人民团结组织（OSPAAAL）制作了约 350 张海报，主题涵盖越南战争、南非种族隔离、美国黑豹党等全球解放运动，是古巴革命平面设计“黄金年代”最核心的产出。',
    images: ['hav-3.jpg'], themes: ['public'],
  },

  // 10. 洛杉矶
  {
    id: 'la-1', city: 'la', title: '《迷魂记》（Vertigo）电影海报', year: '1958', start: 1958, end: 1958,
    designer: 'Saul Bass',
    desc: '好莱坞电影平面的经典：白色螺旋与黑色人物剪影，把眩晕、坠落和心理迷宫压缩成一个图形隐喻，奠定现代电影海报的视觉语言。',
    images: ['la-1.jpg'], themes: ['stage'],
  },
  {
    id: 'la-2', city: 'la', title: '《Ray Gun》杂志封面与版式', year: '1992–1995', start: 1992, end: 1995,
    designer: 'David Carson',
    desc: '后现代 / 垃圾摇滚排印的代表：故意错位、叠字、模糊与手写混排，把杂志版面变成实验视觉，影响一整代平面设计。',
    images: ['la-2.jpg'], themes: ['print', 'experiment'],
  },
]

export const workById = Object.fromEntries(works.map((w) => [w.id, w]))

// 时间轴范围
export const YEAR_MIN = 1885
export const YEAR_MAX = 2000
