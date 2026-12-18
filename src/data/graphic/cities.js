// 城市数据：每座城市一条。
// lon / lat：经纬度，用于在地图上定位。
// europe: true 的城市显示在“欧洲放大镜”里（欧洲城市太密，世界地图上会挤在一起）。
// label：标注线的方向。主地图上用 dx / dy（像素偏移）；欧洲放大镜里用 angle（度，0 = 右，90 = 下）。

export const cities = [
  { id: 'ny', name: '纽约', en: 'New York', lon: -74.006, lat: 40.713, label: { dx: 46, dy: -58 } },
  { id: 'lon', name: '伦敦', en: 'London', lon: -0.128, lat: 51.507, europe: true, label: { angle: 200 } },
  { id: 'ams', name: '阿姆斯特丹', en: 'Amsterdam', lon: 4.904, lat: 52.368, europe: true, label: { angle: 262 } },
  { id: 'waw', name: '华沙', en: 'Warsaw', lon: 21.012, lat: 52.23, europe: true, label: { angle: 330 } },
  { id: 'zrh', name: '苏黎世 / 巴塞尔', en: 'Zürich / Basel', lon: 8.0, lat: 47.47, europe: true, label: { angle: 40 } },
  { id: 'des', name: '德绍', en: 'Dessau', lon: 12.242, lat: 51.832, europe: true, label: { angle: 296 } },
  { id: 'par', name: '巴黎', en: 'Paris', lon: 2.352, lat: 48.857, europe: true, label: { angle: 150 } },
  { id: 'tyo', name: '东京', en: 'Tokyo', lon: 139.65, lat: 35.676, label: { dx: -40, dy: -62 } },
  { id: 'hav', name: '哈瓦那', en: 'Havana', lon: -82.367, lat: 23.114, label: { dx: -54, dy: 56 } },
  { id: 'la', name: '洛杉矶', en: 'Los Angeles', lon: -118.244, lat: 34.052, label: { dx: -36, dy: -64 } },
]

export const cityById = Object.fromEntries(cities.map((c) => [c.id, c]))
