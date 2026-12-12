// A spark lights four new sparks in 3D. The expanding cloud stays in motion.
(() => {
  const canvas=document.getElementById('field');
  const stage=document.querySelector('.hero');
  const controls=stage.querySelector('.instrument');
  const toggle=controls.querySelector('.motion');
  const ignite=controls.querySelector('.ignite');
  const output=controls.querySelector('output');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const gl=canvas.getContext('webgl',{alpha:false,depth:false,antialias:true,powerPreference:'low-power'});
  if(!gl) return;

  const vertex=`
    precision highp float;
    attribute vec4 source;
    attribute vec4 paint;
    attribute vec2 grain;
    attribute vec4 origin;
    uniform float t, n, age, density, spin;
    uniform vec2 pointer;
    varying mediump vec4 tint;
    varying mediump float style;
    varying mediump vec2 axis;
    varying mediump float aspect;
    mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      float k=grain.x, kind=grain.y;
      float e=n-1.6;
      vec3 p=source.xyz;
      float r=length(p);
      float sz=source.w;
      float a=paint.a;
      vec3 hue=paint.rgb;
      float crest=smoothstep(.96,1.54,age)*exp(-max(age-1.54,0.)*2.52);
      float drift=1.-exp(-max(0.,age-1.3)*1.76);
      float flight=0.;
      float movement=0.;
      style=kind;
      if(kind==9.) {
        // The dot catches first. A wave of heat then moves down the stroke.
        float depth=clamp(-p.y/.86,0.,1.);
        float delay=.12+.53*depth+.12*k;
        float since=age-delay;
        float heat=smoothstep(-.18,0.,since);
        float split=max(0.,since);
        float u=1.-exp(-split*2.5);
        vec3 scatter=vec3(cos(83.*k),sin(83.*k),sin(191.*k)*1.38);
        p+=u*(scatter*(.055+.83*k*k)+vec3(p.x*.75,depth*.39,.03));
        a*=(.82+.18*sin(k*311.+age*7.))*(1.-smoothstep(.01,.74,since));
        a*=1.-.45*u;
        hue=mix(hue,vec3(1.,.76,.53),.55*heat*(1.-u));
        sz*=1.+.21*heat;
        movement=.37*u*(1.-u);
        style=source.w>8.?1.:0.;
      } else if(kind>=6.) {
        // Each particle is born at the exact 3D position of its parent.
        float elapsed=age-origin.w;
        float u=clamp(elapsed/grain.x,0.,1.);
        float life=max(0.,elapsed-grain.x);
        float sparkle=exp(-5.4*life);
        float scatter=1.-exp(-life*(.92+paint.b*.6));
        vec3 delta=p-origin.xyz;
        vec3 side=cross(delta,vec3(.48,.57,1.));
        p=origin.xyz+delta*(u*(1.35-.35*u))+.48*side*sin(3.14159*u);
        p+=scatter*(delta*1.4+vec3(.12*delta.y,-.16*delta.x,.19*delta.y));
        // Additional particles at the extreme front of the cloud cross the lens.
        if(kind>=8.){
          flight=smoothstep(.0,1.05,life);
          p+=flight*vec3(.18*delta.xy,1.83+.89*paint.b);
          a*=1.-smoothstep(.46,1.,flight);
        }
        a*=step(0.,elapsed)*(.19+.81*sparkle);
        sz*=.78+.4*sparkle;
        hue=mix(vec3(1.,.126,.057),vec3(1.,.83,.67),paint.g*(.36+.64*sparkle));
        style=kind==7.?1.:0.;
        if(kind==6.||kind==8.) movement=(1.-u)*.84+flight*(1.-flight)*4.;
      } else if(kind==4.) {
        // Suspended in front of the main volume, with the closest dust out of focus.
        float glide=1.-exp(-max(0.,age-1.42)*1.75);
        p*=.21+.79*glide;
        p.xy+=glide*.044*vec2(sin(43.*k+.47*t),cos(28.*k+.39*t));
        movement=.38*glide+.08*sin(t+34.*k);
        a*=glide*glide*(.72+.28*sin(56.*k+1.14*t));
        style=1.;
      } else if (kind==5.) {
        // Independent high velocity embers, strongest at the end of the cascade.
        float travel=max(0.,age-1.08-.39*k);
        flight=1.-exp(-travel*1.62);
        p*=.12+flight*(1.03+1.75*k);
        p.z+=flight*(.65+1.86*k);
        p.y-=.18*flight*flight;
        movement=4.*flight*(1.-flight);
        a*=smoothstep(.0,.21,travel)*(1.-smoothstep(.28,1.28,travel));
        style=0.;
      } else if(r<.0001){
        sz*=.68+.5*crest+.5*(1.-smoothstep(.17,.37,age));
        a*=.88;
        if(kind==1.)hue=vec3(1.,.1,.04);
      } else {
        // The hot gas blooms behind the last three generations. It cools
        // more slowly than the faster sparks and leaves a drifting volume.
        float delay=.25*r+.13*k;
        float reach=smoothstep(.76+delay,1.48+delay,age);
        float flash=exp(-9.*abs(r-(age-1.12)*1.62));
        float spread=.022+.978*reach;
        a*=reach*reach*(1.+.036*e+.27*crest+.65*flash);
        float bend=sin(4.*p.y+t*.53)+cos(2.*p.x-t*.68)+sin(8.*p.z+t*.41);
        p.xy=rotate(.033*bend+.043*drift*r)*p.xy;
        p.xy+=.027*r*vec2(sin(t*.87+5.*p.y+2.*p.z),cos(3.*p.x+t*.9-6.*p.z));
        p*=spread*(.94+.11*drift+.053*k*crest);
        if(kind>1.5){
          p*=.97+.08*sin(k*50.+t*(1.+k));
          a*=.76+.24*sin(28.*k+1.8*t+r*4.);
        }
        hue=mix(hue,vec3(1.,.66,.46),.38*flash);
        if(kind<0.)a*=density;
      }
      // An orbiting perspective camera with a short forward push at ignition.
      float yaw=.38*pointer.x+.255*sin(.54*t)-.26*(1.-drift)+.13*crest;
      float pitch=.31*pointer.y+.15*cos(.48*t)-.1*crest;
      // Pan from the centre of the italic i to its dot as the cascade grows.
      float pan=smoothstep(.17,1.23,age);
      p.xy+=vec2(.084,.388)*(1.-pan);
      p.xy=rotate((spin+.048*sin(t*.48))*pan)*p.xy;
      p.xz=rotate(yaw*(.23+.77*pan))*p.xz;
      p.yz=rotate(pitch*(.23+.77*pan))*p.yz;
      float distanceToEye=2.13-.39*crest-.19*drift-p.z;
      float zoom=1.78/max(.12,distanceToEye);
      vec2 center=vec2(-.06,-.026)+.035*pointer;
      vec2 q=p.xy*zoom+center;
      float edge=1.-smoothstep(.76,1.025,length(q));
      a*=edge*smoothstep(.12,.52,distanceToEye);
      float blur=smoothstep(.42,1.53,abs(p.z));
      float hot=smoothstep(.36,1.5,p.z);
      float streak=1.+movement*min(9.,1.8*zoom+4.3*length(p.xy));
      if(kind==5. || kind==8.)streak+=2.7*movement;
      if(kind>0.&&kind<3.5&&r>.01)sz*=1.+hot*.82;
      if(kind==4.)sz*=1.+1.2*blur;
      if(style!=1.&&style>=0.&&kind!=3.){
        sz*=1.+blur*(1.1+.7*hot);
        a*=1.-.6*blur;
      }
      a*=.77+.23*clamp(zoom,0.,1.8);
      axis=normalize(p.xy+vec2(.00001,.00001));
      aspect=streak;
      gl_Position=vec4(q*distanceToEye,0.,distanceToEye);
      gl_PointSize=clamp(sz*zoom*density*streak,1.,156.);
      tint=vec4(hue,min(1.,a));
    }`;
  const fragment=`
    precision mediump float;
    varying mediump vec4 tint;
    varying mediump float style;
    varying mediump vec2 axis;
    varying mediump float aspect;
    void main(){
      float a=tint.a;
      if(style>=0.){
        vec2 uv=2.*gl_PointCoord-1.;
        uv.y=-uv.y;
        if(aspect>1.){
          uv=vec2(dot(uv,axis),aspect*dot(uv,vec2(-axis.y,axis.x)));
        }
        float d=dot(uv,uv);
        if(style<.5)a*=max(1.-d,0.);
        else if(style<2.5)a*=exp(-4.9*d);
        else a*=min(1.,exp(-45.*d)+.65*exp(-abs(uv.x)*48.-abs(uv.y)*3.8)+.76*exp(-abs(uv.y)*48.-abs(uv.x)*3.9));
      }
      gl_FragColor=vec4(tint.rgb,a);
    }`;
  const program=gl.createProgram();
  for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,code);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return;
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
  const u={};
  for(const name of ['t','n','age','density','pointer','spin']) u[name]=gl.getUniformLocation(program,name);

  let seed=55246;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const {cos,sin,PI}=Math, tau=2*PI;
  const normal=()=>rand()+rand()+rand()+rand()-2;
  const vertices=[];
  // Vermilion, carmine and hot pale sparks. No independent colour bands.
  const palette=[[1.,.109,.055],[1.,.249,.129],[1.,.47,.30],[.74,.131,.13],[1.,.235,.18],[1.,.19,.087]];
  const pale=[1,.83,.72];
  function put(p,size,rgb,alpha,kind,k=rand()){
    const r=Math.hypot(...p);
    const heat=Math.max(0,1-r*3.7)**2;
    const cool=Math.min(1,r**1.35*(1.16-.57*k));
    const red=rgb[0]+heat*(1-rgb[0]);
    const green=rgb[1]*(1-.47*cool)+heat*(.8-rgb[1]);
    const blue=rgb[2]*(1-.57*cool)+heat*(.69-rgb[2]);
    vertices.push(...p,size,red,green,blue,alpha,k,kind);
  }
  // Different velocities and densities leave a torn, uneven silhouette.
  const arms=[
    [.8,1.04,.265,.26,.04,1,1.62],
    [.46,.84,-.3,.19,-.15,2,1.21],
    [.655,1.01,.135,.062,.21,0,.88],
    [1.24,.86,.39,.16,-.13,0,.68],
    [.064,.89,-.22,.09,.22,4,.54],
    [2.82,.69,.12,.22,-.40,3,.28],
    [2.16,.67,-.44,.16,.33,0,.62],
    [3.79,.85,-.19,.12,.22,1,1.20],
    [4.06,.82,.38,.22,-.25,0,.74],
    [5.22,.64,.27,.27,.18,4,.63],
    [5.89,.77,.25,.14,.27,1,.42]
  ];
  function path(arm,lane,twig,q){
    const [angle,len,bend,width,z]=arm;
    const a=angle+bend*(q-.6)+width*(lane+.14*twig+.32*sin(6*q+lane*1.5+angle));
    const r=len*q*(1+.076*lane+.065*twig);
    let x=r*cos(a),y=r*sin(a),h=r*(z+lane*.17+twig*.072+.09*sin(5*q+angle+lane));
    const curl=.194*r**1.48;
    for(let i=0;i<4;i++){
      const freq=10*2**i;
      const amp=curl/(1<<i);
      const fx=sin(freq*y+5*h+.62)*cos(.74*freq*x+angle);
      const fy=sin(freq*x+6*h+angle)*sin(.7*freq*y+2.5);
      x+=amp*(fx+cos(freq*h+y*4.3));
      y+=amp*(fy+sin(freq*h+x*3.2));
    }
    return [x,y,h];
  }
  // Bright filaments along each branch, linked with fully transparent ends.
  for(const arm of arms){
    for(let i=0;i<12*arm[6];i++){
      const lane=normal(),twig=normal(),clr=palette[arm[5]];
      const end=.35+.72*rand(), start=rand()**2*.28, strength=.034+.21*rand()**4;
      for(let j=0;j<=92;j++){
        const q=j/92;
        put(path(arm,lane,twig,start+(end-start)*q),1,clr,strength*sin(q*PI)**.66,-1,0);
      }
    }
  }
  // A much thinner spray of long almost straight sparks.
  for(let j=0;j<870;j++){
    const a=j%3?normal()*.43+.71+(rand()<.33?PI:0):tau*rand(), r=.22+.87*rand()**1.75, z=normal()*.34, f=.024+.45*rand()**5;
    const start=rand()**2*.91;
    for(let i=0;i<=12;i++){
      const q=i/12, s=r*(start+(1-start)*q);
      put([cos(a)*s,sin(a)*s,z*s],1,j%4?palette[1]:pale,f*sin(q*PI),-1,0);
    }
  }

  const lines=vertices.length/10;
  // Only visible during the burst. Give a small fraction of the particles
  // enough velocity to escape the cloud instead of shrinking back with it.
  for(let j=0;j<2500;j++){
    const a=j%2?tau*rand():normal()*.53+.69+(rand()<.33?PI:0);
    const r=.08+.74*rand()**.55,z=normal()*.51;
    const p=[cos(a)*r,sin(a)*r,z*r];
    const k=rand()**6;
    put(p,1.48+4.8*k,j%4?pale:palette[1],.31+.65*k,5,k);
    if(k>.82) put(p,16+19*k,palette[0],.1,5,k);
  }
  const gasStart=vertices.length/10;
  // Fine matter, brighter grains and a soft cloud follow the same streamlines.
  for(const arm of arms){
    for(let i=0;i<9250*arm[6];i++){
      const q=.012+rand()**.67*.99;
      const lane=normal()*(rand()>.76?1.90:.95);
      const p=path(arm,lane,normal(),q);
      const spread=(.002+.142*rand()**4)*q+.001;
      for(let k=0;k<3;k++) p[k]+=normal()*spread;
      const bright=rand()**5;
      const clr=rand()<.068||bright>.945?pale:palette[arm[5]];
      const opacity=(.122+bright*.85)*(1-.54*q);
      if(i%21===0) put(p,13+rand()*35,clr,.023*(1-.63*q),1);
      else put(p,1.+bright*1.72,clr,opacity,0);
    }
  }
  // Some embers cross the stationary dust at different speeds.
  for(let j=0;j<1750;j++){
    const a=tau*rand(),r=.12+.73*rand()**.73;
    const p=[cos(a)*r,sin(a)*r,normal()*.76*r];
    const hot=rand()**7;
    put(p,1.2+hot*3.2,pale,.33+hot*.56,2);
    if(hot>.52) put(p,13+rand()*21,palette[1],.1,2);
  }
  for(let j=0;j<5800;j++){
    const a=tau*rand(),r=.045+.98*rand()**.82;
    const p=[cos(a)*r,sin(a)*r,normal()*.41*r];
    const clr=rand()<.45?palette[1]:rand()<.5?palette[4]:pale;
    const bright=rand()**8;
    put(p,1.10+bright*3.1,clr,.12+bright*.87,2);
    if(bright>.82) put(p,13+rand()*29,clr,.054,2);
    if(bright>.963) put(p,18+rand()*31,clr,.76,3);
  }
  // Light from the common origin and a few sparks caught mid flight.
  for(let i=0;i<85;i++){
    const a=rand()*tau, r=rand()**2*.13;
    put([r*cos(a),r*sin(a),r*normal()],15+rand()*92,palette[1],.032,1);
  }
  // A few drifting clusters separate from the stream.
  for(let j=0;j<29;j++){
    const a=rand()*tau,r=rand()*.59+.25,z=normal()*.17;
    const c=[0,1,2,4,5][j%5], size=.010+.05*rand();
    for(let k=0;k<142;k++){
      const spread=(1+Math.sin(6*a+r*4))*size;
      const s=r+normal()*spread*1.35;
      const t=a+.9*spread*normal()+s*.06;
      const p=[cos(t)*s,sin(t)*s,z+normal()*size];
      put(p,1.15+rand()**5*2,palette[c],.42*rand(),0);
    }
  }
  // Keep the core in its own range so the opening needs very few points.
  const dustEnd=vertices.length/10;
  for(let i=0;i<325;i++){
    const theta=rand()*tau, r=.12+rand()*.56;
    const p=[r*cos(theta),r*sin(theta),.48+rand()*.83];
    const k=rand(), large=rand()**6;
    put(p,2.+5.6*large,i%4?palette[1]:pale,.29+.33*large,4,k);
    if(large>.44) put(p,15+13*large,palette[0],.065,4,k);
  }
  const core=vertices.length/10;
  put([0,0,0],87,pale,.94,3);
  put([0,0,0],57,pale,1,3);
  put([0,0,0],104,[1,.1,.04],.27,1);
  const count=vertices.length/10;
  // Instrument Serif Italic, lowercase i. The bundled font's outline lets
  // the sparks follow the exact contours even before web fonts have loaded.
  function letter(){
    const mask=document.createElement('canvas');
    mask.width=280;
    mask.height=730;
    const ctx=mask.getContext('2d');
    if(!ctx||typeof Path2D==='undefined')return;
    ctx.translate(0,12);
    ctx.fill(new Path2D(
      'M204 605Q185 605 172.5 618.5Q160 632 160 651Q160 678 176.5 694Q193 710 214 710Q234 710 247.5 697.5Q261 685 261 665Q261 637 244 621Q227 605 204 605Z'+
      'M122 -10Q89 -10 75 14.5Q61 39 74 95L148 412Q153 434 149.5 446.5Q146 459 131 459Q113 459 91.5 432.5Q70 406 43 332Q39 319 29 319Q14 319 21 337Q43 406 67.5 445Q92 484 117 500Q142 516 163 516Q198 516 212 491.5Q226 467 213 411L139 94Q134 72 137.5 59.5Q141 47 156 47Q174 47 195.5 73.5Q217 100 244 174Q248 187 258 187Q273 187 266 169Q245 101 219.5 61.5Q194 22 169 6Q144 -10 122 -10Z'
    ));
    const pixels=ctx.getImageData(0,0,mask.width,mask.height).data;
    const previous=seed;
    for(let i=0;i<55000;i++){
      const x=rand()*280,y=rand()*730;
      if(pixels[4*(Math.floor(x)+Math.floor(y)*280)+3]<128)continue;
      const p=[(x-210)*.00126,(y-669)*.00126,normal()*.038];
      const k=rand(),glint=rand()**6;
      const hue=glint>.74?pale:palette[i%palette.length];
      vertices.push(...p,1.42+glint*1.86,...hue,.46+.52*glint,k,9);
      if(glint>.68)vertices.push(...p,16+rand()*26,...palette[0],.034,k,9);
    }
    seed=previous;
  }
  letter();
  const letterCount=vertices.length/10-count;
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  vertices.length=0;
  // Each round lights four times as many points. At eight rounds this
  // yields 65,536 new embers. Older rounds dim behind them.
  const times=[.16,.49,.745,.95,1.12,1.26,1.375,1.468,1.544];
  const speeds=[1.,.112,.097,.087,.069,.056,.046,.037];
  const sizes=[8.7,6.,4.65,3.2,2.5,1.95,1.45,1.21];
  const groups=[];
  const seeds=[];
  const stride=14;
  const fan=[[.121,.114,.079],[-.147,-.065,.06],[-.066,.097,-.154],[.096,-.124,-.09]];
  function seedPoint(pos,parent,start,duration,radius,heat,alpha,kind,random){
    seeds.push(...pos,radius,1,heat,random,alpha,duration,kind,...parent,start);
  }
  let parents=[{p:[0,0,0],v:[0,0,0]}];
  for(let gen=0;gen<times.length-1;gen++){
    const children=[];
    const start=times[gen], duration=times[gen+1]-start;
    const first=seeds.length/stride;
    const speed=speeds[gen];
    for(const parent of parents){
      const twist=rand()*tau;
      for(let j=0;j<4;j++){
        const a=twist+j*1.5708+normal()*.52;
        const direction=[cos(a)*(.85+normal()*.38),sin(a)*(.85+normal()*.39),normal()*1.44];
        const v=gen?parent.v.map((component,i)=>component*.636+speed*direction[i]):fan[j];
        const p=parent.p.map((component,i)=>component+v[i]);
        if(gen<times.length-2)children.push({p,v});
        const hot=rand()**5;
        const rad=sizes[gen]*(1.+hot*.92);
        const heat=gen<3?.94:rand()**2;
        const alpha=gen<4?.97:(.35+hot*.57)*(.97-.036*gen);
        const k=rand();
        seedPoint(p,parent.p,start,duration,rad,heat,alpha,6,k);
        if(gen<3||hot>.86){
          seedPoint(p,parent.p,start,duration,rad*5.4,.06,gen<3?.48:.1,7,k);
          if(gen<3)seedPoint(p,parent.p,start,duration,rad*12.,.06,.14,7,k);
        }
        if(gen>5&&hot>.78&&p[2]>.18){
          seedPoint(p,parent.p,start,duration,rad*1.3,.81,alpha,8,k);
        }
      }
    }
    groups.push({start,first,count:seeds.length/stride-first});
    parents=children;
  }
  parents=[];
  const chain=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,chain);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(seeds),gl.STATIC_DRAW);
  seeds.length=0;
  const attrs=['source','paint','grain','origin'].map(name=>gl.getAttribLocation(program,name));
  function bind(data,cascade){
    gl.bindBuffer(gl.ARRAY_BUFFER,data);
    const bytes=cascade?stride*4:40;
    for(let i=0;i<(cascade?4:3);i++){
      gl.enableVertexAttribArray(attrs[i]);
      gl.vertexAttribPointer(attrs[i],i===2?2:4,gl.FLOAT,false,bytes,[0,16,32,40][i]);
    }
    if(!cascade)gl.disableVertexAttribArray(attrs[3]);
  }
  function draw(){
    bind(buffer,false);
    if(age>.76){
      gl.drawArrays(gl.LINE_STRIP,0,lines);
      const first=age>1.08&&age<2.75?lines:gasStart;
      gl.drawArrays(gl.POINTS,first,(age>1.42?count:dustEnd)-first);
    }
    if(age<=1.42) gl.drawArrays(gl.POINTS,core,count-core);
    if(age<1.52&&letterCount) gl.drawArrays(gl.POINTS,count,letterCount);
    if(age>=times[0]){
      bind(chain,true);
      const next=groups.find(g=>g.start>age);
      const last=groups[groups.length-1];
      gl.drawArrays(gl.POINTS,0,next?next.first:last.first+last.count);
    }
  }
  const startAge=letterCount?-.48:0;
  let phase=0, age=reduced.matches?5:startAge, spin=0, targetSpin=0, energy=1.6, power=1.6;
  let x=0,y=0,tx=0,ty=0,last=0,frame=0,visible=true,paused=reduced.matches,lost=false;
  function render(){
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.pointer,x,y);
    gl.uniform1f(u.t,phase);
    gl.uniform1f(u.age,age);
    gl.uniform1f(u.spin,spin);
    // Rise by one power per round, then let the meter cool to its idle value.
    let level=power;
    if(age<times[times.length-1]){
      const i=times.findIndex(t=>t>age);
      level=i===0?0:i-1+(age-times[i-1])/(times[i]-times[i-1]);
    }else{
      const cooling=Math.max(0,age-times[times.length-1]-.32);
      level+=(groups.length-power)*Math.exp(-2.9*cooling);
    }
    gl.uniform1f(u.n,level);
    draw();
    if(output.textContent!==level.toFixed(2)||!controls.style.getPropertyValue('--power')){
      output.textContent=level.toFixed(2);
      controls.style.setProperty('--power',(level/groups.length*100)+'%');
    }
  }
  function resize(){
    const dim=Math.min(1680,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2)));
    canvas.width=canvas.height=dim;
    gl.viewport(0,0,dim,dim);
    gl.uniform1f(u.density,dim/825);
    render();
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(now-last<(age<2.6?14:30))return;
    const dt=Math.min(.10,(now-last)/1000);
    last=now;
    const k=1-Math.exp(-4.6*dt);
    phase+=dt*(.43+.088*(power-1.6));
    age+=dt;
    spin+=(targetSpin-spin)*k;
    x+=(tx-x)*k;y+=(ty-y)*k;
    energy=Math.max(1.6,energy-dt*.54);
    power+=(energy-power)*k;
    render();
  }
  function sync(){
    cancelAnimationFrame(frame);
    toggle.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    controls.classList.toggle('paused',paused);
    if(!paused && visible && !document.hidden && !lost){
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  let fired=false;
  function pulse(){
    if(paused || lost || (fired&&age<1.64)) return;
    fired=true;
    age=startAge;
    energy=Math.min(7,energy+3.7);
    targetSpin=.56*(rand()-.5);
  }
  stage.addEventListener('pointermove',event=>{
    if(paused||event.pointerType==='touch')return;
    const b=stage.getBoundingClientRect();
    const nx=2*(event.clientX-b.left)/b.width-1;
    const ny=2*(event.clientY-b.top)/b.height-1;
    energy=Math.min(7,energy+Math.min(.18,Math.hypot(nx-tx,ny-ty)*1.5));
    tx=nx;ty=ny;
  });
  stage.addEventListener('pointerleave',()=>{tx=ty=0;});
  stage.addEventListener('click',event=>{if(!event.target.closest('a,button'))pulse();});
  ignite.addEventListener('click',pulse);
  toggle.addEventListener('click',()=>{paused=!paused;sync();});
  reduced.addEventListener('change',()=>{
    paused=reduced.matches;
    if(paused&&!lost){
      age=Math.max(5,age);
      energy=power=1.6;
      render();
    }
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(stage);
  }
  canvas.addEventListener('webglcontextlost',()=>{lost=true;stage.classList.remove('live');sync();});
  resize();
  addEventListener('resize',resize);
  stage.classList.add('live');
  sync();
})();
