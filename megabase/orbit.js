import * as T from './three.module.min.js'

const tau = Math.PI * 2
const hull = 0xffefd5, frame = 0x344256, alloy = 0x8798ab, glass = 0x20387d

// A screen-space sky keeps the limb below the stations at every zoom level.
const backdrop = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  depthWrite: false, depthTest: false,
  uniforms: { aspect: { value: 1 }, time: { value: 0 } },
  vertexShader: `
    varying vec2 v;
    void main() {
      v = position.xy;
      gl_Position = vec4(v, 1., 1.);
    }`,
  fragmentShader: `
    varying vec2 v;
    uniform float aspect, time;
    float hash(vec2 p) {
      vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
      q += dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p) {
      vec2 i=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float clouds(vec2 p) {
      float a=.5, s=0.;
      for(int i=0;i<6;i++) {
        s+=a*noise(p);
        p=mat2(1.7,1.2,-1.2,1.7)*p;
        a*=.5;
      }
      return s;
    }
    void main() {
      vec2 p=vec2(v.x*aspect,v.y);
      float d=length(p+vec2(-.55,5.42))-5.;
      vec3 c=vec3(.017,.028,.08)+vec3(.07,.08,.19)*exp(-abs(p.y-.34*p.x)*2.);
      vec2 grid=p*62.;
      float star=hash(floor(grid));
      c+=step(.958,star)*pow(star,35.)*(1.-smoothstep(.0,.105,length(fract(grid)-.5)));
      c+=vec3(.09,.46,.88)*exp(-abs(d)*17.);
      if(d<0.) {
        vec2 uv=vec2(p.x+time*.012,sqrt(-d)*2.);
        float n=clouds(uv*5.+noise(uv*4.));
        float aurora=noise(vec2(uv.x*3.,time*.04));
        c=mix(vec3(.015,.09,.21),vec3(.38,.75,.93),smoothstep(.39,.8,n));
        c+=vec3(.0,.68,.49)*exp(-abs(uv.y-.46-aurora*.48)*12.)*noise(uv*vec2(90.,2.));
        c*=.24+.76*exp(d*4.);
        c+=vec3(.08,.47,.86)*exp(d*17.);
      }
      c+=vec3(.66,.93,1.)*exp(-abs(d)*180.);
      gl_FragColor=vec4(c,1.);
    }`,
}))
backdrop.frustumCulled = false
backdrop.renderOrder = -100

export function space(parent, random, parts, glow) {
  parent.add(backdrop)
  const ships = Array.from({ length: 3 }, () => {
    const ship = new T.Group()
    const body = parts()
    body.box(0, 0, 0, .23, .16, .64, hull)
    body.box(0, 0, -.1, .52, .07, .25, frame)
    body.light(0, 0, -.33, .16, .1, .04, 0x68dbff)
    body.mount(ship)
    glow(ship, 0, 0, -.4, 0x53caff, .95, .95)
    parent.add(ship)
    return { ship, phase: random() }
  })
  return (time, count, camera, districts) => {
    backdrop.material.uniforms.aspect.value = camera.aspect
    backdrop.material.uniforms.time.value = time / 1000
    const stops = [...districts.values()]
    ships.forEach(({ ship, phase }, i) => {
      ship.visible = i < count - 1
      if (!ship.visible) return
      const t = time / 9500 + phase + i
      const a = stops[Math.floor(t) % count].pos
      const b = stops[(Math.floor(t) + 1) % count].pos
      ship.position.lerpVectors(a, b, t % 1)
      ship.position.y = 1.4 + Math.sin(Math.PI * (t % 1)) * 1.6
      ship.lookAt(b.x, 1.4, b.z)
    })
  }
}

function wheel(parent, radius, tint, parts) {
  const ring = new T.Group()
  const kit = parts()
  for (let i = 0; i < 48; i++) {
    const angle = tau * i / 48
    const x = Math.sin(angle), z = Math.cos(angle)
    kit.box(x*radius, 0, z*radius, radius*.135, .23, .33, i%6 ? hull : tint, angle)
    kit.light(x*(radius+.17), 0, z*(radius+.17), radius*.09, .07, .02, tint, angle)
    if (!(i%8)) kit.box(x*radius/2, 0, z*radius/2, .14, .13, radius, alloy, angle)
  }
  kit.mount(ring)
  parent.add(ring)
  return ring
}

export function station(group, tint, seed, colors, parts, glow, clear) {
  const type = seed % 3
  const base = new T.Group()
  group.add(base)
  group.rotation.y = (seed % 17) * .17
  const beacon = glow(group, 0, 3.2, 0, tint, 1.2, .85)
  const drone = new T.Group()
  group.add(drone)
  const bot = parts()
  bot.box(0, 0, 0, .28, .2, .25, hull)
  bot.box(0, 0, 0, .49, .1, .13, frame)
  bot.mount(drone)
  const engine = glow(drone, 0, 0, 0, tint, 1.6, 1)
  const sparks = Array.from({ length: 7 }, () => glow(drone, 0, 0, 0, 0xffda73, .24, 1))
  const wave = new T.Group()
  group.add(wave)
  const lights = Array.from({ length: 32 }, (_, i) =>
    glow(wave, Math.cos(i*tau/32), 0, Math.sin(i*tau/32), tint, .36, 1))
  wave.position.y = 1.5
  let rings = [], level, warning = false, started = -Infinity, finished = -Infinity
  const dock = new T.Vector3(.5, 1.6, .5)
  const site = new T.Vector3()

  function grow(n) {
    const stage = [11, 51, 201, 501, 1501].filter(limit => n >= limit).length
    const pods = n < 51 ? 0 : Math.min(type === 1 ? 18 : 24, 2 + Math.floor(3*Math.log2(n/51)))
    const key = stage + '/' + pods
    if (key === level) return
    level = key
    clear(base)
    rings = []
    const kit = parts()
    kit.box(0, 1.45, 0, 1.12, 1.65, 1.12, hull)
    for (const y of [.6, 1.8, 2.25]) kit.box(0, y, 0, 1.22, .18, 1.22, frame)
    kit.box(0, 2.48, 0, .74, .34, .74, tint)
    kit.box(0, 2.9, 0, .055, .65, .055, alloy)
    kit.light(0, 3.23, 0, .1, .1, .1, tint)
    kit.light(0, 1.82, 0, 1.24, .06, 1.24, tint)
    if (type === 1) {
      // Paired propellant tanks along the industrial spine.
      for (const x of [-.89, .89]) {
        kit.box(x, 1.33, 0, .55, 1.57, .62, hull)
        for (const y of [.64, 1.96]) kit.box(x, y, 0, .59, .15, .66, tint)
        kit.box(x, .41, 0, .36, .28, .4, frame)
        kit.light(x, .26, 0, .31, .04, .35, 0x70dcff)
      }
    } else if (type === 2) {
      for (const side of [-1, 1]) {
        kit.box(side*.48, 2.71, 0, .07, .96, .07, alloy)
        kit.box(side*.48, 3.06, 0, .42, .08, .42, hull)
      }
    }
    site.set(.6, 2, .5)
    if (stage) {
      kit.box(0, 1.5, 0, 6.4, .18, .18, alloy)
      kit.box(0, 1.35, .9, .68, .68, .76, frame)
      kit.light(0, 1.35, 1.29, .45, .11, .03, tint)
      for (const side of [-1, 1]) {
        const rows = [8, 6, 4][type]
        kit.box(side*2.7, 1.52, 0, 1.5, .08, rows*.44+.08, alloy)
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < 3; col++) {
            kit.box(side*(2.23+col*.47), 1.59, (row-(rows-1)/2)*.44, .44, .07, .4, row%2 ? glass : 0x3253ae)
          }
        }
      }
      site.set(2.7, 1.75, .6)
    }
    const arms = [4, 2, 6][type]
    for (let i = 0; i < pods; i++) {
      const angle = tau * (i%arms) / arms + (type === 0 ? Math.PI/4 : 0)
      const row = Math.floor(i/arms)
      const r = 1 + (row%3)*.74
      const y = .96 + Math.floor(row/3)*.62
      const x = Math.sin(angle), z = Math.cos(angle)
      kit.box(x*r, y, z*r, .61, .54, .76, i%4 ? hull : tint, angle)
      kit.box(x*(r+.26), y, z*(r+.26), .65, .58, .08, frame, angle)
      kit.light(x*r, y+.28, z*r, .38, .03, .12, tint, angle)
      site.set(x*r, y+.48, z*r)
    }
    if (stage >= 3) {
      const ring = wheel(base, type === 0 ? 3.8 : 3.1, tint, parts)
      ring.position.y = .42
      rings.push(ring)
    }
    if (stage >= 4) {
      for (const side of [-1, 1]) {
        kit.box(0, 1.4, side*2, .25, .26, 3.6, alloy)
        kit.box(0, 1.4, side*3.46, 1.45, .87, .92, hull)
        kit.box(0, 1.4, side*3.94, 1.25, .66, .08, frame)
        kit.light(0, 1.66, side*4, 1.12, .05, .06, tint)
      }
    }
    if (stage >= 5) {
      const upper = wheel(base, 2.05, tint, parts)
      upper.position.y = 2.86
      rings.push(upper)
    }
    kit.mount(base)
  }

  function trigger(event, now) {
    if (event.kind === 'attention') return
    const color = colors[event.source] ?? tint
    engine.material.color.setHex(color)
    if (event.kind === 'complete') {
      finished = now
      for (const light of lights) light.material.color.setHex(color)
    } else if (now - started > 1400) started = now
  }

  function animate(now, reduced) {
    const t = reduced ? 0 : now/1000
    base.position.y = .09*Math.sin(t*.6+seed)
    beacon.position.y = 3.23 + base.position.y
    beacon.material.color.setHex(warning ? 0xff2914 : tint)
    beacon.scale.setScalar(warning ? 3.6 + Math.sin(t*7) : 1.2)
    rings.forEach((ring, i) => { ring.rotation.y = t*(i ? -.23 : .12) })
    const age = (now-started)/1000
    drone.visible = !reduced && age < 2.2
    if (drone.visible) {
      const progress = Math.min(1, age/.65, (2.2-age)/.65)
      drone.position.lerpVectors(dock, site, progress)
      drone.position.y += Math.sin(progress*Math.PI)*1.25 + base.position.y
      sparks.forEach((spark, i) => {
        spark.visible = progress === 1
        const r = (age*3+i/7)%1
        spark.position.set(Math.sin(i*4)*r*.45, r*.45-.15, Math.cos(i*4)*r*.45)
      })
    }
    const pulse = (now-finished)/1350
    wave.visible = !reduced && pulse < 1
    if (wave.visible) {
      wave.scale.setScalar(.6 + pulse*4)
      for (const light of lights) light.material.opacity = 1-pulse
    }
  }
  return { grow, trigger, animate, top: () => 3.3, setWarning(value) { warning = value } }
}
