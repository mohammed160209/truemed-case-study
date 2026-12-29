// A soft, slowly moving mint-and-aqua gradient for the hero. Plain WebGL, no library.
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;uniform float t;
// sin-free hash (Dave Hoskins): sin() of large numbers breaks up into stripes on some GPUs
float h(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.6;
  float s=t*.045;
  vec2 q=vec2(fbm(p+vec2(0.,s)),fbm(p+vec2(5.2,1.3)-s));
  vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+s*1.3),fbm(p+3.*q+vec2(8.3,2.8)-s));
  float f=fbm(p+2.5*w);
  vec3 base=vec3(.925,.968,.945);
  vec3 em=vec3(.60,.88,.76);
  vec3 aq=vec3(.80,.93,.95);
  vec3 sun=vec3(.99,.94,.82);
  vec3 c=mix(base,em,smoothstep(.35,.85,f));
  c=mix(c,aq,smoothstep(.3,.9,w.x)*.65);
  c=mix(c,sun,smoothstep(.55,.95,q.y)*.35);
  c=mix(c,vec3(1.),smoothstep(.0,.9,uv.y)*.18);
  gl_FragColor=vec4(c,1.);
}`;

export function startShader(canvas: HTMLCanvasElement, still: boolean) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) {
    canvas.style.background = 'linear-gradient(160deg,#E8F6EF,#CDEFE0 45%,#E3F2F4)';
    return;
  }
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.style.background = 'linear-gradient(160deg,#E8F6EF,#CDEFE0 45%,#E3F2F4)';
    return;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, 'r');
  const uT = gl.getUniformLocation(prog, 't');

  const scale = 0.5; // render at half size; the gradient is soft anyway
  const fit = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  const t0 = performance.now();
  const frame = () => {
    fit();
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, 20 + (performance.now() - t0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  if (still) {
    frame();
    addEventListener('resize', frame);
    return;
  }
  const loop = () => {
    // Skip frames while the full-screen prototype covers the page, so the phone spends its time on the app.
    if (visible && !document.hidden && !document.body.classList.contains('app-open')) frame();
    requestAnimationFrame(loop);
  };
  loop();
}
