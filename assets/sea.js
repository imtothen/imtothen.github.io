// The original Imⁿ field, seen through one wide window across all three works.
(() => {
  const canvas = document.getElementById('current');
  const sea = canvas.parentElement;
  const toggle = sea.querySelector('.sea-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, visible = false, frame = 0, last = 0;
  let time = 57.0, mx = .61, my = .51, tx = mx, ty = my, impulse = 0;
  let gl, u;
  const vertex = 'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}';
  const fragment = `
    precision highp float;
    uniform vec2 R, M;
    uniform float T, pulse;
    float hash(vec2 p) {
      p=fract(p*vec2(123.34,456.21));
      p+=dot(p,p+45.32);
      return fract(p.x*p.y);
    }
    float noise2d(vec2 p) {
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    float fbm(vec2 p) {
      float a=.5,s=0.;
      mat2 r=mat2(1.6,1.2,-1.2,1.6);
      for(int i=0;i<4;i++){s+=a*noise2d(p);p=r*p;a*=.5;}
      return s/.9375;
    }
    void main() {
      vec2 screen=gl_FragCoord.xy/R;
      vec2 scale=vec2(R.x/R.y,1.)*.73;
      vec2 uv=(screen-.5)*scale;
      vec2 delta=(screen-M)*scale;
      float d=length(delta);
      vec2 q=vec2(fbm(uv*1.3+vec2(0.,T*.035)),fbm(uv*1.3+vec2(5.2,1.3)-T*.03));
      vec2 w=uv*1.15+1.8*q+delta/(d+.03)*.17*exp(-d*2.6);
      float f=fbm(w+vec2(T*.012,-T*.01));
      float c=abs(fract(f*10.)-.5);
      float g=smoothstep(.28,.78,f);
      float line=(1.-smoothstep(0.,.068,c))*(.25+.75*g);
      vec3 warm=vec3(.93,.90,.85), ember=vec3(1.,.335,.095);
      float light=1.-smoothstep(.04,.72,d);
      vec3 col=vec3(.027,.027,.039);
      col+=warm*(pow(g,1.8)*.38+line*.38);
      col+=ember*(pow(g,3.)*.92*light+line*.56*exp(-d*2.5));
      col+=warm*.08*exp(-d*4.);
      col+=ember*(.24+.8*g+line)*pulse*exp(-d*4.);
      col*=1.-.5*length((screen-.5)*vec2(.72,1.));
      col+=(hash(gl_FragCoord.xy)-.5)*.036;
      gl_FragColor=vec4(col,1.);
    }`;

  function draw() {
    gl.uniform2f(u.M,mx,my);
    gl.uniform1f(u.T,time);
    gl.uniform1f(u.pulse,impulse);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio,1.5,1680/w);
    canvas.width = Math.round(w*scale);
    canvas.height = Math.round(h*scale);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(u.R,canvas.width,canvas.height);
    draw();
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now-last<40) return;
    const dt = Math.min(.12,(now-last)/1000);
    last = now;
    time += dt*.5;
    const k = 1-Math.exp(-3.2*dt);
    mx += (tx-mx)*k;
    my += (ty-my)*k;
    impulse *= Math.exp(-dt*2.5);
    draw();
  }
  function sync() {
    cancelAnimationFrame(frame);
    toggle.classList.toggle('paused',paused);
    toggle.setAttribute('aria-label',paused?'Play water animation':'Pause water animation');
    if (visible && !paused && !document.hidden && sea.classList.contains('ready')) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function aim(event) {
    if (paused || toggle.contains(event.target)) return;
    const r = canvas.getBoundingClientRect();
    tx = (event.clientX-r.left)/r.width;
    ty = 1-(event.clientY-r.top)/r.height;
  }
  function setup() {
    gl = canvas.getContext('webgl',{antialias:false,alpha:false,depth:false,powerPreference:'low-power'});
    if (!gl) return;
    const program = gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return;
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program,'p');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    u = {};
    for (const key of ['T','M','R','pulse']) u[key] = gl.getUniformLocation(program,key);
    resize();
    sea.classList.add('ready');
    addEventListener('resize',resize);
    sea.addEventListener('pointermove',aim);
    sea.addEventListener('pointerdown',event=>{
      if (!paused && !toggle.contains(event.target)) {aim(event);impulse=1;}
    });
    toggle.addEventListener('click',()=>{paused=!paused;sync();});
    reduced.addEventListener('change',()=>{paused=reduced.matches;sync();});
    document.addEventListener('visibilitychange',sync);
    canvas.addEventListener('webglcontextlost',()=>{sea.classList.remove('ready');sync();});
  }
  // The hero and the seascape never need to run at the same time.
  function activate(onScreen) {
    visible = onScreen;
    if (visible && !gl) setup();
    sync();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>activate(entry.isIntersecting),{rootMargin:'120px'}).observe(sea);
  } else activate(true);
})();
