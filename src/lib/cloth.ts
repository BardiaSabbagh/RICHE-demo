/**
 * شیدر پارچه: عکس اول مثل یک تکه پارچه جمع می‌شود و کنار می‌رود و عکس بعدی پیدا می‌شود.
 * در شروع (۰) و پایان (۱) خروجی دقیقاً خود عکس است، بدون هیچ تغییری.
 */
const VERT = `#version 300 es
out vec2 v;
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); v=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D A,B;
uniform vec2 R,SA,SB,FA,FB;
uniform float P,D;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }

// same crop as CSS object-fit: cover with object-position
vec2 cover(vec2 u, vec2 s, vec2 f){ float r=R.x/R.y,i=s.x/s.y; vec2 k=r>i?vec2(1.,i/r):vec2(r/i,1.); return u*k+(1.-k)*f; }

const float W=.34;
float edge(vec2 u){
  float s=D>0.?u.x:1.-u.x;
  float d=s*.86+u.y*.14+(noise(vec2(u.y*2.6,1.7))-.5)*.14;
  float q=mix(-W-.08,1.+W+.08,P);
  return smoothstep(-W,W,d-q);
}
float bell(float e){ return 4.*e*(1.-e); }

float height(vec2 u){
  float a=bell(edge(u));
  if(a<=0.) return 0.;
  vec2 q=vec2(u.x*R.x/R.y,u.y);
  float n=noise(q*vec2(1.5,.9)+vec2(D*P*1.4,0.));
  float f=sin(q.x*8.5+n*5.+u.y*1.6)*.55+sin(q.x*19.+n*8.-u.y*2.4)*.2+(noise(q*vec2(6.,1.6))-.5)*.5;
  return f*a;
}

void main(){
  float e=edge(v), a=bell(e);
  if(a<=.0001){ o=vec4(e>.5?texture(A,cover(v,SA,FA)).rgb:texture(B,cover(v,SB,FB)).rgb,1.); return; }
  float px=.0035, h=height(v);
  vec2 g=vec2(height(v+vec2(px,0.))-h, height(v+vec2(0.,px))-h)/px;
  vec2 u=v+g*vec2(R.y/R.x,1.)*.0065;
  float m=smoothstep(.34,.66,e+h*.16);
  vec3 ca=texture(A,cover(u,SA,FA)).rgb;
  vec3 cb=texture(B,cover(mix(v,u,.55),SB,FB)).rgb;
  cb*=1.-.55*smoothstep(0.,.5,e);
  vec3 c=mix(cb,ca,m);
  // light across the folds, the dark side leans to the logo green
  float l=clamp(1.-g.x*.075*D-g.y*.05,.16,1.9);
  float s=clamp(1.-l,0.,1.)*a;
  vec3 green=vec3(.055,.16,.13);
  c=mix(c,c*l,a);
  c=mix(c,green*(dot(c,vec3(.33))*1.6+.22),s*.5);
  c+=vec3(.85,1.,.95)*pow(max(l-1.,0.),2.)*.22*a;
  o=vec4(c,1.);
}`;

type Tex = { tex: WebGLTexture; size: [number, number]; focus: [number, number] };

export class Cloth {
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private loc: Record<string, WebGLUniformLocation | null> = {};
  private tex: (Tex | undefined)[] = [];
  private last: [number, number, number, number] = [0, 0, 0, 1];
  private frame = 0;
  private slow = 0;
  private prev = 0;
  quality = 1;
  dead = false;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const p = (this.prog = gl.createProgram()!);
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.dead = true;
      canvas.style.visibility = "hidden";
    });
  }

  /** منتظر آماده شدن شیدر بدون قفل کردن صفحه */
  async ready() {
    const gl = this.gl;
    const ext = gl.getExtension("KHR_parallel_shader_compile");
    if (ext) {
      const t = performance.now();
      while (!gl.getProgramParameter(this.prog, ext.COMPLETION_STATUS_KHR) && performance.now() - t < 6000)
        await new Promise((r) => setTimeout(r, 30));
    }
    if (!gl.getProgramParameter(this.prog, gl.LINK_STATUS))
      throw new Error("cloth shader: " + gl.getProgramInfoLog(this.prog));
    gl.useProgram(this.prog);
    for (const n of ["A", "B", "R", "SA", "SB", "FA", "FB", "P", "D"]) this.loc[n] = gl.getUniformLocation(this.prog, n);
    gl.uniform1i(this.loc.A, 0);
    gl.uniform1i(this.loc.B, 1);
    gl.bindVertexArray(gl.createVertexArray());
  }

  has(i: number) {
    return !!this.tex[i];
  }

  load(i: number, img: HTMLImageElement, focus: [number, number]) {
    if (this.dead) return;
    const gl = this.gl;
    const old = this.tex[i];
    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.tex[i] = { tex, size: [img.naturalWidth, img.naturalHeight], focus: [focus[0] / 100, focus[1] / 100] };
    if (old) gl.deleteTexture(old.tex);
    if (i === this.last[0] || i === this.last[1]) this.request();
  }

  /** همین حالا بکش، تا بوم هیچ‌وقت خالی دیده نشود */
  flush() {
    cancelAnimationFrame(this.frame);
    if (!this.dead) this.draw(performance.now());
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const k = Math.min(devicePixelRatio || 1, 2) * this.quality;
    const W = Math.max(1, Math.round(w * k));
    const H = Math.max(1, Math.round(h * k));
    if (this.canvas.width !== W || this.canvas.height !== H) {
      this.canvas.width = W;
      this.canvas.height = H;
      this.flush();
    }
  }

  /** a = عکس فعلی، b = عکس بعدی، p = از ۰ تا ۱، dir = جهت حرکت */
  set(a: number, b: number, p: number, dir = 1) {
    const l = this.last;
    if (l[0] === a && l[1] === b && l[2] === p && l[3] === dir) return;
    this.last = [a, b, p, dir];
    this.request();
  }

  private request() {
    if (!this.frame && !this.dead) this.frame = requestAnimationFrame(this.draw);
  }

  private draw = (t: number) => {
    this.frame = 0;
    const [a, b, p, dir] = this.last;
    const ta = this.tex[a];
    const tb = this.tex[b] ?? ta;
    if (!ta || !tb) return;
    const gl = this.gl;
    // slow machine: drop the drawing size a step (applied while nothing moves)
    if (p > 0 && p < 1) {
      const dt = t - this.prev;
      if (dt < 200) this.slow = dt > 30 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    } else if (this.slow > 10 && this.quality > 0.5) {
      this.quality -= 0.25;
      this.slow = 0;
      return this.resize();
    }
    this.prev = t;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, ta.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tb.tex);
    gl.uniform2f(this.loc.R, this.canvas.width, this.canvas.height);
    gl.uniform2f(this.loc.SA, ...ta.size);
    gl.uniform2f(this.loc.SB, ...tb.size);
    gl.uniform2f(this.loc.FA, ...ta.focus);
    gl.uniform2f(this.loc.FB, ...tb.focus);
    gl.uniform1f(this.loc.P, p);
    gl.uniform1f(this.loc.D, dir);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  destroy() {
    cancelAnimationFrame(this.frame);
    if (this.dead) return;
    this.tex.forEach((t) => t && this.gl.deleteTexture(t.tex));
    this.gl.deleteProgram(this.prog);
    this.dead = true;
  }
}
