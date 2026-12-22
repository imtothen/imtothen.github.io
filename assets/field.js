// Embers gather into Imⁿ. The exponent ignites a cascade in three dimensions.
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
    uniform float t, n, age, density, spin, textEdge;
    uniform vec2 pointer;
    varying mediump vec4 tint;
    varying mediump float style;
    varying mediump vec2 axis;
    varying mediump float aspect;
    mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    // The influence of each eddy falls away smoothly from its centre.
    vec2 eddy(vec2 p,vec2 centre,float falloff,float strength){
      vec2 d=p-centre;
      return centre+rotate(strength*exp(-falloff*dot(d,d)))*d;
    }
    // x follows the flow, v runs across it. Bend the surface at three
    // different scales so the fine folds follow the larger ones.
    vec3 current(float x,float v,out float light){
      float a=.64*t;
      float q=2.82*x-2.5*v+.33*sin(2.4*x+3.2*v+.86*a);
      float y=.17*x+.255*v+.216*sin(q-.56*a)+.104*sin(2.7*x+2.6*v+.65*a)+.062*sin(3.8*v+4.*x-.34*a);
      float z=-.29*v+.204*cos(q+.6*a);
      vec2 p=vec2(x+.086*cos(2.2*x+3.1*v-.6*a),y);
      p=eddy(p,vec2(.24+.12*sin(.47*a),.19+.1*cos(.65*a)),6.75,1.19+.35*cos(.56*a));
      p=eddy(p,vec2(-.33+.13*sin(.46*a),-.18+.12*sin(.55*a)),9.3,-.93+.39*sin(.51*a));
      p+=.046*vec2(cos(5.3*p.y-4.3*p.x+.55*a),sin(6.2*p.x+4.7*p.y+.52*a));
      p+=.021*vec2(sin(8.9*p.x+7.1*p.y+.73*a),cos(9.7*p.x-9.4*p.y-.49*a));
      p+=.009*vec2(cos(17.*p.y+13.4*p.x-.53*a),sin(19.1*p.x+17.2*p.y+.6*a));
      p.y+=.015*sin(9.1*v+4.*x+.62*a)+.006*sin(19.6*v-5.7*x+.3*a);
      p+=.031*vec2(sin(7.*x+5.7*v-.37*a),cos(5.75*x-7.*v+.76*a));
      p.y+=.01*sin(11.*x+21.*v-.48*a)+.006*cos(28.*x+17.*v+.54*a);
      p.x+=.016*cos(8.*p.x+13.*v-.87*a);
      float band=.5+.5*cos(6.8*v+1.56*x+.78*cos(y*3.+a));
      light=.16+.55*band+.29*(.5+.5*sin(2.8*x+2.3*v+.44*a));
      return vec3(p,z);
    }
    vec3 dye(float light){
      return mix(vec3(.60,.031,.069),vec3(1.,.60,.45),light*light*light);
    }
    vec3 coast(vec3 delta,float life,float speed){
      float travel=1.-exp(-life*(.92+speed*.6));
      return travel*(delta*1.4+vec3(.12*delta.y,-.16*delta.x,.19*delta.y));
    }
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
      float tide=smoothstep(2.02,4.05,age);
      float flight=0.;
      float movement=0.;
      style=kind;
      // The superscript is the origin of the first generation.
      vec2 exponent=vec2(.631,.208);
      if(kind>=12.){
        // Follow selected sparks from the last generation. Sample earlier
        // positions for the tails, keeping the water beneath them live.
        float tail=kind==14. ? 0. : source.w;
        float when=age-k;
        float at=when-(.86+.17*step(16.,kind))*tail;
        float side=origin.w;
        float join=smoothstep(2.53,3.63,at);
        float together=smoothstep(3.14,5.96,at);
        float close=exp(-38.*(when-3.63)*(when-3.63));
        p+=coast(p-origin.xyz,age-1.544,paint.b);
        float x=paint.r+(.61-.82*paint.r)*together;
        float v=paint.g+side*(.014+.045*together);
        float light;
        vec3 flow=current(x,v,light);
        vec3 gap=flow-p;
        // Two arcs turn into neighbouring paths on one fold of the wave.
        p+=join*gap;
        p.xy-=vec2(-gap.y,gap.x)*side*.26*sin(3.14159*join);
        float focus=paint.a;
        float visible=smoothstep(2.03,2.63,when)*(1.-smoothstep(4.86,5.96,when));
        hue=mix(vec3(1.,.11,.035),vec3(1.,.69,.46),focus*(1.-tail));
        a=visible*focus;
        if(kind==16.){
          // The first two trails open out into a fan of fine strands.
          style=-1.;
          a*=density*.15*smoothstep(2.62,3.18,at)*(1.-tail*tail);
        }else if(kind==15.){
          // Fine flecks slip through the wake, with a wider spread near
          // the tail. Their offset narrows as the current takes over.
          float seed=fract(tail*2845.);
          float spread=(.013+.071*tail)*(.32+.68*seed)*(1.-.81*together);
          p.xy+=spread*vec2(cos(49.*seed+.93*at),sin(23.*seed+1.64*at));
          sz=1.24+1.38*seed;
          style=0.;
          hue=vec3(1.,.24+.42*seed,.19);
          a*=smoothstep(2.35,2.76,at)*(.18+.72*seed)*(1.-.66*tail);
        }else if(kind==14.){
          // The two cores brighten briefly when they pass one another.
          style=sz>14.?1.:0.;
          if(style==1.){
            hue=vec3(1.,.13,.045);
            a*=.49+.39*close;
          }else{
            hue=mix(hue,vec3(1.,.96,.79),.86);
            a*=1.43;
          }
          sz*=(.44+.56*focus)*(1.+.43*close);
        }else{
          a*=smoothstep(2.53,3.03,at)*(1.-tail*tail);
          if(kind==12.){
            style=-1.;
            a*=density*1.46;
          }else{
            style=1.;
            sz=13.*(.49+.51*focus);
            a*=.17*(1.-tail);
          }
        }
      } else if(kind==11.){
        float light;
        p=current(source.x,source.y,light);
        style=-1.;
        // First threads unfurl just behind the moving sparks.
        float form=1.;
        if(age<6.19){
          float arrival=3.4+.82*smoothstep(-.52,.66,source.x)+.47*abs(source.y+.35);
          form=smoothstep(arrival,arrival+1.33,age);
        }
        a*=density*form*(.62+1.06*light);
        hue=dye(light);
      } else if(kind>=9.) {
        // Gently curved paths converge on the wordmark at different times.
        float gather=smoothstep(-1.36+.16*k,-.67+.22*k,age);
        float loose=1.-gather;
        // A few embers lag behind the outline.
        loose+=step(.946,k)*(.45+.4*sin(k*350.+age*1.1))*(1.-loose);
        vec3 ray=vec3(cos(257.*k),sin(257.*k),sin(691.*k));
        vec3 dust=ray*(.12+1.08*fract(37.7*k));
        dust.xy=rotate(.57*loose)*dust.xy;
        float wave=length(p.xy-exponent);
        float delay=kind==10. ? .14+.1*k : .21+.4*wave+.11*k;
        float since=age-delay;
        float heat=smoothstep(-.25,0.,since);
        float u=1.-exp(-max(0.,since)*2.55);
        if(kind==10.){
          float charge=smoothstep(-.16,.17,age);
          p.xy+=.28*charge*(p.xy-exponent);
          a*=1.3+.56*charge;
        }
        p+=dust*loose+.032*loose*vec3(sin(14.*p.y),cos(9.*p.x),0.);
        // Heat travels from the exponent across m and I, releasing the dust.
        p+=u*(ray*vec3(1.,1.,1.42)*(.11+.89*k*k)+vec3(-.45*p.x,.18*p.x,.04));
        a*=(.83+.17*sin(k*311.+age*7.))*(1.-smoothstep(.09,.84,since));
        a*=1.-.41*u;
        hue=mix(vec3(1.,.15,.077),hue,.18+.82*gather);
        hue=mix(hue,vec3(1.,.76,.53),.72*heat*(1.-u));
        sz*=1.+.18*heat+.22*loose+.12*gather;
        movement=.52*u*(1.-u)+.36*gather*loose;
        style=source.w>8.?1.:0.;
      } else if(kind>=6.) {
        // Each particle is born at the exact 3D position of its parent.
        float elapsed=age-origin.w;
        float u=clamp(elapsed/grain.x,0.,1.);
        float life=max(0.,elapsed-grain.x);
        float sparkle=exp(-5.4*life);
        vec3 delta=p-origin.xyz;
        vec3 side=cross(delta,vec3(.48,.57,1.));
        p=origin.xyz+delta*(u*(1.35-.35*u))+.48*side*sin(3.14159*u);
        p+=coast(delta,life,paint.b);
        // Additional particles at the extreme front of the cloud cross the lens.
        if(kind>=8.){
          flight=smoothstep(.0,1.05,life);
          p+=flight*vec3(.18*delta.xy,1.83+.89*paint.b);
          a*=1.-smoothstep(.46,1.,flight);
        }
        a*=step(0.,elapsed)*(.19+.81*sparkle);
        sz*=.78+.4*sparkle;
        float temperature=kind==7. ? .06 : paint.g;
        hue=mix(vec3(1.,.126,.057),vec3(1.,.83,.67),temperature*(.36+.64*sparkle));
        style=kind==7.?1.:0.;
        if(kind==6.||kind==8.) movement=(1.-u)*.84+flight*(1.-flight)*4.;
        // Let the cloud hang for a beat. Nearby sparks then bend together
        // before the individual folds resolve into the full moving sheet.
        if(age>2.02 && kind!=8.){
          float k1=fract(paint.b*2317.), k2=fract(paint.g*1847.);
          float glint=smoothstep(.96,1.,k2);
          float settle=1.;
          if(age<5.98){
            settle=smoothstep(2.98+.61*k1,4.84+1.14*paint.b,age);
            float bend=settle*(1.-settle);
            p.xy=rotate(.87*bend)*p.xy;
            p.x-=.72*settle*settle;
            float hold=smoothstep(2.02,2.66,age);
            if(kind==6.){
              a*=1.+hold*(.62+3.2*glint);
              sz*=1.+hold*(.18+.66*glint);
              // Selected sparks hand off to the brighter trail heads.
              if(paint.r<0.)a*=1.-smoothstep(2.03,2.63,age+paint.r+1.);
            }else{
              a*=1.-.75*hold;
            }
          }
          float x=(paint.b-.5)*2.49;
          float v=2.*sqrt(paint.g)-1.;
          float light;
          vec3 to=current(x,v,light);
          float lift=pow(k1,7.);
          to.y+=lift*.91*(k2-.46)+.005*sin(k2*23.);
          to.z+=lift*.35*(k2-.48);
          p=mix(p,to,settle);
          hue=mix(hue,dye(light),settle);
          float opacity=(.111+.182*light+.4*glint)*(.82+.18*sin(25.*k1+1.22*t));
          float size=1.41+glint*1.85;
          // Only a subset of the sparks needs a soft halo. Shrink the others
          // as they cool to avoid blending large, transparent point sprites.
          if(kind==7.){
            float glow=step(.51,fract(paint.b*149.));
            size=glow*(37.+48.*k1);
            opacity=glow*(.097+.09*glint)*settle*settle;
          }
          sz=mix(sz,size,settle);
          a=mix(a,opacity,settle);
        }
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
        a*=.88*smoothstep(.08,.29,age);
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
      if(kind<6.)a*=1.-smoothstep(2.02,2.96,age);
      // An orbiting perspective camera with a short forward push at ignition.
      float yaw=.38*pointer.x+.255*sin(.54*t)-.26*(1.-drift)+.13*crest;
      float pitch=.31*pointer.y+.15*cos(.48*t)-.1*crest;
      yaw*=1.-.64*tide;
      pitch*=1.-.54*tide;
      // Follow the sparks back to the middle as they fill the viewport.
      float pan=smoothstep(.17,1.23,age);
      if(kind<9.)p.xy+=exponent*(1.-pan);
      p.xy=rotate((spin*(1.-.85*tide)+.048*sin(t*.48))*pan)*p.xy;
      p.xz=rotate(yaw*(.23+.77*pan))*p.xz;
      p.yz=rotate(pitch*(.23+.77*pan))*p.yz;
      float distanceToEye=2.13-.39*crest-.19*drift-p.z;
      float zoom=1.78/max(.12,distanceToEye);
      vec2 center=vec2(-.06,-.026)+.035*pointer;
      vec2 q=p.xy*zoom+center;
      float edge=1.-smoothstep(.76,1.025,length(q));
      if(kind<9.||kind>=11.)edge*=smoothstep(textEdge,textEdge+.22,q.x);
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
  for(const name of ['t','n','age','density','pointer','spin','textEdge']) u[name]=gl.getUniformLocation(program,name);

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
  // Outlines from the same EB Garamond fonts as the masthead (OFL-garamond.txt).
  // This small mask is sampled once, independent of the web fonts' load order.
  function wordmark(){
    const mask=document.createElement('canvas');
    mask.width=1440;
    mask.height=700;
    const ctx=mask.getContext('2d');
    if(!ctx||typeof Path2D==='undefined')return;
    function glyph(x,y,scale,path){
      ctx.setTransform(scale,0,0,scale,x,y);
      ctx.fill(new Path2D(path));
    }
    glyph(0,16,1,
      'M48 -5Q35 -5 27 -2Q19 0 19 6Q19 18 52 24Q90 31 110 47Q130 63 130 98V550Q130 585 116 600Q101 615 63 622'+
      'Q30 628 30 642Q30 648 38 650Q46 653 59 653Q86 653 104 652Q121 651 137 650Q153 650 176 650Q198 650 212 650'+
      'Q226 651 242 652Q258 653 285 653Q298 653 306 650Q314 648 314 642Q314 635 306 630Q298 625 281 622'+
      'Q244 615 227 600Q210 585 210 550V98Q210 63 231 47Q252 31 289 24Q306 21 314 17Q322 13 322 6Q322 0 314 -2'+
      'Q306 -5 293 -5Q266 -5 248 -4Q231 -2 215 -1Q199 0 176 0Q151 0 132 -1Q114 -2 94 -4Q75 -5 48 -5Z');
    glyph(330,16,1,
      'M44 -3Q36 -3 30 -1Q24 1 24 8Q24 15 30 18Q37 21 47 24Q61 29 76 36Q90 42 90 62V277Q90 304 84 324'+
      'Q78 345 52 349Q48 350 46 353Q43 356 43 362Q43 372 51 374Q78 381 94 388Q110 396 122 406Q135 415 153 426'+
      'Q155 427 157 428Q159 430 162 430Q168 430 168 423Q168 416 166 394Q163 373 163 359Q163 349 165 347H167'+
      'Q190 369 228 392Q265 414 323 414Q359 414 383 398Q407 383 423 345H426Q458 374 499 394Q540 414 589 414'+
      'Q622 414 644 394Q666 374 678 342Q689 310 689 275V62Q689 42 703 36Q717 29 732 24Q742 21 748 18Q755 15 755 8'+
      'Q755 2 750 0Q746 -3 735 -3Q715 -3 704 -2Q693 0 684 1Q674 2 656 2Q639 2 628 1Q617 0 605 -2Q593 -3 573 -3'+
      'Q564 -3 558 0Q553 2 553 8Q553 16 560 19Q566 22 576 24Q592 28 606 35Q619 42 619 62V272Q619 296 608 318'+
      'Q597 339 579 353Q561 367 539 367Q514 367 492 361Q471 355 452 340Q424 318 424 268V62Q424 42 439 35'+
      'Q454 28 469 24Q479 22 486 18Q492 15 492 8Q492 2 487 0Q482 -3 472 -3Q452 -3 440 -2Q429 0 418 1Q408 2 390 2'+
      'Q373 2 362 1Q351 0 339 -2Q327 -3 307 -3Q299 -3 293 0Q287 2 287 8Q287 16 294 18Q302 21 310 24Q325 29 340 36'+
      'Q354 42 354 62V272Q354 296 343 318Q332 339 314 353Q296 367 274 367Q249 367 228 361Q206 355 187 340'+
      'Q160 320 160 268V62Q160 42 174 36Q188 29 203 24Q211 21 218 18Q226 16 226 8Q226 2 220 0Q215 -3 206 -3'+
      'Q186 -3 174 -2Q163 0 153 1Q143 2 125 2Q108 2 98 1Q87 0 76 -2Q64 -3 44 -3Z');
    glyph(1131,421,.55,
      'M63 -16Q57 -16 52 -12Q46 -7 42 0Q38 6 36 14Q35 22 38 28L154 312Q172 356 156 356Q146 356 135 354'+
      'Q124 351 111 341Q98 331 82 310Q78 306 74 306Q69 307 67 314Q67 320 70 330Q74 339 79 348Q84 358 88 364'+
      'Q103 387 128 400Q154 413 188 414Q199 414 208 408Q217 403 222 393Q226 383 221 371L155 201Q152 194 156 193'+
      'Q161 192 164 197Q205 267 248 316Q290 364 329 389Q368 414 398 414Q419 414 434 400Q450 385 454 360'+
      'Q459 336 445 304L353 86Q338 50 358 50Q370 50 388 59Q405 68 423 80Q441 93 454 104Q468 114 472 118'+
      'Q473 119 474 119Q474 119 475 119Q478 119 480 116Q483 114 483 110Q483 102 479 96Q453 65 424 40Q394 15 362 0'+
      'Q331 -14 299 -14Q290 -14 281 -8Q272 -1 268 9Q263 19 268 30Q297 97 326 164Q356 230 382 297Q398 338 393 354'+
      'Q388 371 374 372Q363 373 348 364Q333 356 314 338Q295 321 273 294Q261 280 241 250Q221 221 196 182'+
      'Q171 144 144 100Q118 57 94 15Q85 -1 78 -8Q71 -16 63 -16Z');
    const pixels=ctx.getImageData(0,0,mask.width,mask.height).data;
    const previous=seed;
    for(let i=0;i<156000;i++){
      const x=rand()*mask.width,y=rand()*mask.height;
      if(pixels[4*(Math.floor(x)+Math.floor(y)*mask.width)+3]<128)continue;
      const superscript=x>1131;
      const kind=superscript?10:9;
      const p=[(x-700)*.0011,(y-341)*.0011,normal()*.037];
      const k=rand(),glint=rand()**6;
      const warmth=superscript?.07:x<330?.57-.46*y/700:.52;
      const hue=glint>.79?pale:[1,warmth,.72*warmth];
      vertices.push(...p,1.58+glint*1.69,...hue,.5+.5*glint,k,kind);
      if(glint>.68)vertices.push(...p,16+rand()*26,...palette[0],.033,k,kind);
    }
    seed=previous;
  }
  wordmark();
  const markCount=vertices.length/10-count;
  // A sparse set of continuous threads shares the surface of the cooled sparks.
  const threadStart=vertices.length/10;
  const savedSeed=seed;
  const segments=192;
  for(let i=0;i<426;i++){
    const v=rand()*2-1, opacity=.035+.124*rand()**4;
    const start=rand()*.64-1.43,end=.72+rand()*.72;
    // Zero alpha at both ends hides the joins in a single line strip.
    for(let j=0;j<=segments;j++){
      const f=j/segments, x=start+(end-start)*f;
      const strength=j===0||j===segments ? 0 : opacity*sin(PI*f)**.64;
      vertices.push(x,v,0,1,1,1,1,strength,0,11);
    }
  }
  seed=savedSeed;
  const threadCount=vertices.length/10-threadStart;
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
          seedPoint(p,parent.p,start,duration,rad*5.4,heat,gen<3?.48:.1,7,k);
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
  // Choose real eighth generation sparks by position. Keep their endpoint,
  // parent and speed so their first few frames coincide with the explosion.
  const pairStart=seeds.length/stride;
  const lastStart=groups[groups.length-1].first*stride;
  const paths=[];
  function pair(upper,lower,x,v,delay,weight){
    for(const side of [1,-1]){
      const [cx,cy]=side>0?upper:lower;
      let best=Infinity, match;
      for(let i=lastStart;i<pairStart*stride;i+=stride){
        if(seeds[i+9]!==6||seeds[i+4]<0)continue;
        const d=(seeds[i]-cx)**2+(seeds[i+1]-cy)**2+(seeds[i+2]-.07)**2;
        if(d<best){best=d;match=i;}
      }
      seeds[match+4]=-1-delay;
      paths.push({match,x,v,delay,weight,side});
    }
  }
  pair([-.59,.18],[-.58,-.53],-.19,-.48,0,1);
  pair([-.58,.56],[-.53,.01],-.29,.72,.58,.62);
  pair([-.22,.28],[-.16,-.50],-.032,.21,.85,.53);
  pair([-.79,-.12],[-.71,-.56],-.58,-.53,.96,.44);
  pair([.25,.46],[.26,-.32],.14,.47,1.06,.47);
  const pathSeed=seed;
  const steps=96;
  function trace(path,sample,kind,opacity){
    const {match:i,x,v,delay,side}=path;
    seeds.push(seeds[i],seeds[i+1],seeds[i+2],sample,x,v,seeds[i+6],opacity,
               delay,kind,seeds[i+10],seeds[i+11],seeds[i+12],side);
  }
  function filament(path,kind){
    trace(path,0,kind,0);
    for(let j=0;j<=steps;j++)trace(path,j/steps,kind,path.weight);
  }
  for(const path of paths){
    filament(path,12);
    for(let j=0;j<9;j++){
      filament({...path,delay:path.delay+.14*rand(),
                v:path.v+.15*normal(),x:path.x+.067*normal()},16);
    }
  }
  const glowStart=seeds.length/stride;
  for(const path of paths){
    for(let j=0;j<steps;j++)trace(path,j/steps,13,path.weight);
    trace(path,58,14,path.weight);
    trace(path,16,14,path.weight);
    trace(path,7.5,14,path.weight);
    for(let j=0;j<164;j++)trace(path,rand(),15,path.weight);
  }
  seed=pathSeed;
  const glowCount=seeds.length/stride-glowStart;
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
    if(age>.76&&age<2.96){
      gl.drawArrays(gl.LINE_STRIP,0,lines);
      const first=age>1.08&&age<2.75?lines:gasStart;
      gl.drawArrays(gl.POINTS,first,(age>1.42?count:dustEnd)-first);
    }
    if(age<=1.42) gl.drawArrays(gl.POINTS,core,count-core);
    if(age<1.8&&markCount) gl.drawArrays(gl.POINTS,count,markCount);
    if(age>3.4)gl.drawArrays(gl.LINE_STRIP,threadStart,threadCount);
    if(age>=times[0]){
      bind(chain,true);
      const next=groups.find(g=>g.start>age);
      const last=groups[groups.length-1];
      gl.drawArrays(gl.POINTS,0,next?next.first:last.first+last.count);
      if(age>2.03&&age<7.16){
        gl.drawArrays(gl.LINE_STRIP,pairStart,glowStart-pairStart);
        gl.drawArrays(gl.POINTS,glowStart,glowCount);
      }
    }
  }
  const startAge=markCount?-1.26:0;
  const stillAge=markCount?-.27:5;
  let phase=0, age=reduced.matches?stillAge:startAge, spin=0, targetSpin=0, energy=1.6, power=1.6;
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
    const rect=canvas.getBoundingClientRect();
    const intro=stage.querySelector('.intro').getBoundingClientRect();
    // Fade the spray before it reaches the text in the two-column layout.
    const sideBySide=intro.right<rect.left+rect.width/2;
    gl.uniform1f(u.textEdge,sideBySide?2*(intro.right-rect.left)/rect.width-1:-1.3);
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
      age=stillAge;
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
