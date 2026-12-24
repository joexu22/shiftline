// One painted backdrop per place. Each is drawn once, then reused as a bitmap.
import { ink, c, box, poly, disc, ray } from './pixel.js'
export const W = 560,
  H = 200
function city() {
  let seed = 812
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const fade = c.createLinearGradient(0, 0, 0, 148)
  ;['#15152f', '#4a3765', '#a45478', '#fb8376', '#ffc078'].forEach((v, i) =>
    fade.addColorStop(i / 4, v),
  )
  box(0, 0, W, H, fade)
  for (let i = 0; i < 135; i++) box(W * rand(), rand() * 79, 1, 1, '#ffffff66')
  for (let i = -36; i <= 36; i++) {
    const w = Math.round(Math.sqrt(36 * 36 - i * i))
    if (i > 4 && (i % 6 === 0 || (i > 15 && i % 6 === 1))) continue
    box(273 - w, 95 + i, w * 2, 1, i < 0 ? '#fff3b1' : '#ffda86')
  }
  for (let i = 0; i < 44; i++) {
    const x = rand() * W,
      y = 39 + rand() * 83
    box(x, y, rand() * 67, 1, '#ffc89961')
    box(x + 10, y - 2, rand() * 30, 2, '#ff9e9259')
  }
  for (const [index, color] of ['#a45770', '#673e64', '#35274d'].entries()) {
    let x = 0
    while (x < W) {
      const w = 4 + Math.floor(rand() * 14)
      const y = 117 + index * 9 - rand() * 18 - Math.abs(x - 280) * rand() * 0.2
      box(x, y, w, 150 - y, color)
      box(x + w * 0.2, y - 4, w * 0.6, 6, color)
      if (rand() < 0.36) {
        box(x + 3, y - 14, 1, 15, color)
        box(x + 3, y - 14, 1, 1, '#ffae87')
      }
      for (let j = y + 4; j < 142; j += 4)
        if (rand() < 0.35) box(x + 2, j, w * 0.45, 1, '#ff9a7866')
      x += w
    }
  }
  for (const side of [0, 1]) {
    c.save()
    if (side) {
      c.translate(W, 0)
      c.scale(-1, 1)
    }
    for (const x of [18, 185]) {
      const y = x === 18 ? 46 : 89
      poly('#332644', x - 7, 145, x, y, x + 3, y - 4, x + 10, 145)
      box(x + 1, y - 18, 1, 21, '#332644')
      box(x, y - 18, 3, 2, '#ff675a')
      box(x - 6, y + 8, 17, 3, '#392748')
      for (let i = 0; i < 6; i++)
        ray(
          x + 1 + i * 12,
          y + 10 + Math.sqrt(i) * 11,
          x + 13 + i * 12,
          y + 10 + Math.sqrt(i + 1) * 11,
          1,
          '#372446',
        )
    }
    c.restore()
  }
  box(0, 143, W, 57, '#25213d')
  for (let i = 0; i < 180; i++) box(rand() * W, rand() * 57 + 143, rand() * 22, 1, '#433252')
  for (const y of [145, 151, 164, 188, 191]) box(0, y, W, 2, ink)
  for (let x = -420; x < 1000; x += 90) ray((x + 280) / 2, 143, x, 200, 1, ink)
  box(0, 141, W, 2, '#100f22')
  for (let x = 0; x < W; x += 42) {
    box(x, 139, 31, 2, '#201a34')
    box(x, 140, 12, 1, '#ffa07c')
    box(x, 189, 26, 1, '#ae5761')
  }
}

const looks = {
  // sky stops, far, mid, near, road, road light, light source
  salt: ['#6fc3e8 #a7dcee #f9e3b4 #ffc98a', '#c6b9a8', '#9c8f8b', '#6b6272', '#4d4a63', '#8f879a'],
  hall: ['#2a1838 #5b2a52 #a4486a #e79a86', '#6f3a5e', '#4d2849', '#321c38', '#3a2140', '#7d4a62'],
  market: ['#3a1d2a #8e3b2f #e0763a #ffc861', '#a34e36', '#74352f', '#472530', '#3b2433', '#94573f'],
  peaks: ['#1c2a44 #36506f #5f7f97 #a9c0c4', '#53708a', '#3b526d', '#263750', '#2a3548', '#5f7385'],
  river: ['#12333c #236060 #4f9a86 #cfe6a6', '#3f7f78', '#2a5d5f', '#1b4149', '#233c44', '#5c8f7f'],
  fort: ['#160f22 #38204a #6d3355 #d97b4a', '#4b2a4a', '#35203c', '#22162c', '#2b1d33', '#74465a'],
  alley: ['#0e1430 #27315e #57609a #c7c3df', '#3c4678', '#2a325c', '#1a2042', '#262b4a', '#6c74a6'],
  road: ['#4a3f74 #a4587c #f0906a #ffd9a0', '#8a6a86', '#6a5a5e', '#4d5a40', '#5b6a42', '#93a058'],
  cistern: ['#0d1424 #16283a #1f4252 #2c5a66', '#2f4a5c', '#223848', '#16222f', '#3a4458', '#6a7890'],
}
export function scenery(place) {
  if (!looks[place]) return city()
  const [stops, far, mid, near, road, light] = looks[place]
  let seed = 100 + place.length * 977 + place.charCodeAt(0) * 31
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const fade = c.createLinearGradient(0, 0, 0, 142)
  stops.split(' ').forEach((v, i, all) => fade.addColorStop(i / (all.length - 1), v.slice(0, 7)))
  box(0, 0, W, H, fade)
  const cloud = (x, y, w, k) => {
    for (let i = 0; i < 4; i++) box(x + i * w * 0.12, y - i * 2, w - i * w * 0.22, 2, k)
  }
  const ridge = (base, rise, k, step = 9) => {
    let y = base
    for (let x = 0; x < W; x += step) {
      y = Math.max(base - rise, Math.min(base + 6, y + (rand() - 0.5) * rise * 0.5))
      box(x, y, step + 1, 145 - y, k)
    }
  }
  if (place === 'salt') {
    disc(290, 78, 17, '#fff6d2')
    for (let i = 0; i < 9; i++) cloud(rand() * W, 18 + rand() * 55, 40 + rand() * 50, '#ffffff77')
    box(0, 112, W, 32, '#3f86a8')
    for (let i = 0; i < 70; i++) box(rand() * W, 113 + rand() * 27, 4 + rand() * 18, 1, '#bfe8ee88')
    // The boats that were ready, and the arch.
    for (const [x, y] of [[215, 121], [262, 126], [318, 119]]) {
      poly(near, x - 13, y, x + 13, y, x + 8, y + 5, x - 8, y + 5)
      box(x, y - 17, 1, 17, near)
      poly('#f7ead0', x + 2, y - 16, x + 11, y - 3, x + 2, y - 3)
    }
    for (const x of [0, 104]) {
      box(x, 52, 32, 92, mid)
      box(x + 3, 52, 8, 92, far)
      for (let j = 58; j < 140; j += 9) box(x, j, 32, 1, near)
    }
    box(-4, 40, 146, 16, mid)
    box(-4, 40, 146, 4, far)
    for (let x = 0; x < 142; x += 16) box(x, 33, 9, 8, mid)
    for (let i = 0; i < 6; i++) box(500 + i * 11, 134 - i * 12, 80, 13, i % 2 ? '#f4ecdf' : '#dfd3c6')
  } else if (place === 'hall') {
    for (let x = 14; x < W; x += 78) {
      box(x, 22, 40, 100, near)
      disc(x + 20, 28, 20, near)
      box(x + 4, 28, 32, 90, '#e79a86')
      disc(x + 20, 30, 16, '#f7c39b')
      for (let j = 0; j < 5; j++) box(x + 4 + j * 7, 30, 3, 88, ['#c2466f', '#ffd98c', '#7f4b9a'][j % 3])
      box(x + 4, 66, 32, 2, near)
    }
    for (let x = 60; x < W; x += 78) {
      box(x, 4, 16, 138, mid)
      box(x + 3, 4, 4, 138, far)
      box(x - 4, 130, 24, 12, far)
    }
    for (let x = 0; x < W; x += 26) poly('#8d2f4a', x, 0, x + 26, 0, x + 13, 12 + (x % 3) * 3)
    for (let x = 6; x < W; x += 30) {
      box(x, 126, 18, 16, near)
      box(x + 2, 121, 14, 4, mid)
    }
  } else if (place === 'market') {
    disc(300, 92, 26, '#ffe9a0')
    ridge(104, 34, far, 21)
    ridge(116, 26, mid, 27)
    // Cloth hung for sale, and nobody buying.
    const cloth = ['#e0563a', '#f2b84b', '#5a8f8a', '#f4ecd6', '#a2446a']
    for (let row = 0; row < 2; row++) {
      const y = 48 + row * 26
      ray(0, y, W, y + 6, 1, near)
      for (let x = 8 + row * 13; x < W; x += 34)
        box(x, y + (x * 6) / W, 16 + rand() * 9, 14 + rand() * 13, cloth[Math.floor(rand() * 5)])
    }
    for (let x = 4; x < W; x += 92) {
      box(x + 4, 108, 3, 35, near)
      box(x + 58, 108, 3, 35, near)
      for (let j = 0; j < 8; j++) poly(j % 2 ? '#f4ecd6' : '#c74934', x + j * 8, 104, x + j * 8 + 8, 104, x + j * 8 + 8, 114, x + j * 8 + 4, 117, x + j * 8, 114)
      box(x + 6, 129, 54, 13, mid)
    }
  } else if (place === 'peaks') {
    for (let i = 0; i < 16; i++) cloud(rand() * W, 8 + rand() * 40, 70 + rand() * 80, '#d9e6ea33')
    for (const [x, y, w, k] of [[90, 38, 130, far], [260, 26, 160, far], [470, 34, 150, far], [10, 70, 110, mid], [180, 66, 120, mid], [370, 58, 140, mid], [540, 64, 120, mid]]) {
      poly(k, x - w, 145, x, y, x + w, 145)
      poly('#dfeaf0', x, y, x + 13, y + 14, x + 4, y + 11, x - 3, y + 17, x - 12, y + 13)
    }
    // The bridge Vex checked first.
    ray(120, 112, 300, 112, 2, near)
    for (let x = 122; x < 300; x += 12) ray(x, 112, x, 100 + Math.abs(x - 210) * -0.08, 1, near)
    for (let i = 0; i < 190; i++) {
      const x = rand() * W,
        y = rand() * 138
      ray(x, y, x - 3, y + 7, 1, '#d5e8ef44')
    }
  } else if (place === 'river') {
    disc(300, 70, 14, '#f8f7cf')
    ridge(96, 24, far, 13)
    for (let x = 10; x < W; x += 61) {
      const h = 30 + rand() * 24
      box(x, 126 - h, 40, h, mid)
      poly(near, x - 5, 126 - h, x + 20, 110 - h, x + 45, 126 - h)
      for (let j = 0; j < 3; j++) box(x + 6 + j * 11, 134 - h, 6, 8, rand() < 0.45 ? '#ffe29a' : near)
    }
    box(0, 122, W, 20, '#3f8f93')
    for (let i = 0; i < 75; i++) box(rand() * W, 123 + rand() * 18, 5 + rand() * 20, 1, '#d6f2c766')
    for (let x = 30; x < W; x += 75) for (let j = 0; j < 7; j++) ray(x + j * 4, 88 + j * 2, x + j * 4 - 2, 108 + j * 3, 1, '#7fbf6a')
  } else if (place === 'fort') {
    for (let i = 0; i < 90; i++) box(rand() * W, rand() * 70, 1, 1, '#ffffff77')
    ridge(108, 20, far, 17)
    for (let x = 0; x < W; x += 20) box(x, 76, 12, 9, mid)
    box(0, 84, W, 60, mid)
    for (let j = 92; j < 142; j += 9) for (let x = (j % 2) * 9; x < W; x += 24) box(x, j, 22, 1, near)
    // One window with the whole feast behind it.
    box(232, 86, 88, 38, near)
    box(236, 90, 80, 30, '#ffc861')
    for (const x of [252, 268, 284, 300]) box(x, 90, 2, 30, near)
    for (let x = 240; x < 312; x += 9) disc(x, 113, 3, ['#c74934', '#f4ecd6', '#a2643a'][x % 3])
    box(238, 116, 76, 4, '#7a3f34')
    for (const x of [60, 160, 400, 510]) {
      box(x, 96, 3, 14, near)
      disc(x + 1, 93, 5, '#ff8a3c')
      disc(x + 1, 92, 2, '#fff0b0')
    }
  } else if (place === 'road') {
    disc(300, 86, 20, '#ffeab0')
    for (let i = 0; i < 9; i++) cloud(rand() * W, 14 + rand() * 50, 50 + rand() * 60, '#ffd9b866')
    // The mountain, with the stair going up it.
    poly('#5d4a74', 290, 145, 430, 10, 560, 145)
    poly('#6f5a86', 430, 10, 452, 36, 440, 60, 470, 145, 560, 145)
    poly('#f6e4d4', 430, 10, 442, 24, 434, 28, 428, 22, 420, 26, 417, 22)
    for (let i = 0; i < 12; i++) ray(424 + (i % 2 ? 12 : -12), 34 + i * 9, 424 + (i % 2 ? -14 : 14), 42 + i * 9, 1, '#ffdf9a')
    ridge(118, 24, mid, 15)
    ridge(130, 14, near, 9)
    for (let x = 6; x < W; x += 47) {
      const y = 122 + ((x * 7) % 9)
      box(x + 7, y, 3, 20, ink)
      disc(x + 8, y - 5, 10, '#3f4d38')
      disc(x + 6, y - 8, 6, '#5b6e46')
    }
  } else if (place === 'cistern') {
    // Arches going back into the dark, standing in water.
    for (const [w, y, k, step] of [[14, 34, mid, 62], [22, 14, far, 104]]) {
      for (let x = -10; x < W + 20; x += step) {
        box(x, y, w, 142 - y, k)
        box(x, y, 3, 142 - y, '#4d6c7c')
        for (let i = 0; i < 14; i++) {
          const a = (i / 13) * Math.PI
          disc(Math.round(x + w / 2 + step / 2 - Math.cos(a) * (step / 2)), Math.round(y + 14 - Math.sin(a) * 18), 5, k)
        }
      }
      box(0, 0, W, y - 2, k)
    }
    box(0, 0, W, 9, near)
    box(0, 122, W, 22, '#1f5064')
    for (let i = 0; i < 80; i++) box(rand() * W, 123 + rand() * 18, 5 + rand() * 20, 1, rand() < 0.3 ? '#a9dcd8' : '#3c8290')
    for (const x of [96, 262, 470]) {
      box(x, 0, 1, 40, ink)
      box(x - 4, 38, 9, 10, ink)
      box(x - 3, 39, 7, 8, '#ffcf65')
      box(x - 1, 41, 3, 4, '#fff6d2')
      box(x - 5, 124, 11, 1, '#ffd98c')
      box(x - 3, 128, 7, 1, '#ffd98c')
    }
  } else {
    disc(290, 40, 15, '#f3f0ff')
    disc(296, 36, 12, '#57609a')
    for (let i = 0; i < 70; i++) box(rand() * W, rand() * 60, 1, 1, '#ffffff88')
    ridge(112, 30, far, 19)
    for (const [x, w, y, k] of [[-10, 96, 8, near], [80, 70, 40, mid], [148, 54, 62, far], [360, 60, 58, far], [412, 72, 34, mid], [478, 100, 4, near]]) {
      box(x, y, w, 140 - y, k)
      box(x, y, w, 3, light)
      for (let j = y + 12; j < 126; j += 17)
        for (let u = x + 9; u < x + w - 8; u += 17) box(u, j, 7, 9, rand() < 0.28 ? '#ffd88a' : ink)
    }
    ray(86, 70, 480, 62, 1, ink)
    for (let x = 110; x < 470; x += 30) disc(x, 71 - (x - 86) * 0.02, 2, '#ffe9a8')
  }
  box(0, 143, W, 57, road)
  for (let i = 0; i < 180; i++) box(rand() * W, rand() * 55 + 144, rand() * 22, 1, light + '66')
  for (const y of [145, 151, 164, 188]) box(0, y, W, 1, near)
  for (let x = -420; x < 1000; x += 90) ray((x + 280) / 2, 143, x, 200, 1, near)
  box(0, 141, W, 3, near)
  box(0, 140, W, 1, light)
}
