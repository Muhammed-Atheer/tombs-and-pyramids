/* Drawing: one draw call per place, stone textures, baked light, lamps, a hand torch. World axes: x east, y north, z up, metres. */
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aT; layout(location=3) in vec2 aU; layout(location=4) in vec2 aL; layout(location=5) in vec4 aE; layout(location=6) in vec3 aM;
uniform mat4 uV; out vec3 vP,vN,vT; out vec2 vU,vL; out vec4 vE; flat out vec3 vM;
void main(){vP=aP;vN=aN;vT=aT;vU=aU;vL=aL;vE=aE*131.07;vM=aM;gl_Position=uV*vec4(aP,1.);}`;
const SKY=`uniform vec3 uSz,uSh,uSd; uniform vec4 uHi;
float rg(float a){return sin(a*3.+uHi.y)*.5+sin(a*7.3+1.7)*.27+sin(a*17.+.4)*.12+sin(a*41.)*.05+sin(a*97.)*.02;}
vec3 sky(vec3 d){float h=max(d.z,0.);vec3 c=mix(uSh,uSz,1.-exp(-h*3.4));float s=max(dot(d,uSd),0.);c+=vec3(1.,.80,.54)*(pow(s,1400.)*30.+pow(s,40.)*.40+pow(s,6.)*.20)*length(uSh);
 if(uHi.x>0.){float a=atan(d.x,d.y),q=atan(sin(a-uHi.w),cos(a-uHi.w)),w=smoothstep(uHi.z,uHi.z+.42,abs(q)),m=.16+.84*smoothstep(-.35,.75,cos(q));
  for(int i=0;i<2;i++){float I=float(i);float e=uHi.x*m*(i==0?(.62+.38*rg(a+2.1))*.78:(.50+.42*rg(a))*(.30+.70*w));float f=smoothstep(e+.0025,e-.0015,d.z);float r=sin(a*70.+rg(a*3.+I)*11.)*.5+sin(a*171.+rg(a*5.)*7.)*.3;vec3 k=vec3(.66,.49,.33)*length(uSh)*.36*(.80+.17*r*smoothstep(0.,e,d.z)+.22*smoothstep(e*.55,e*.7,d.z));c=mix(c,mix(k,uSh*.80,i==0?.62:.34),f);}}
 if(d.z<0.)c=mix(c,vec3(.74,.55,.36)*length(uSh)*.50,smoothstep(0.,-.012,d.z));return c;}`;
const TONE=`uniform vec2 uX; uniform vec2 uR;
vec3 tone(vec3 c){c*=uX.x;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.59,.11))),c,.80));vec2 q=gl_FragCoord.xy/uR-.5;c*=1.-dot(q,q)*.62;c=pow(clamp(c,0.,1.),vec3(1./2.2));return c+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/200.;}`;
const FS=`#version 300 es
precision highp float; precision highp sampler2DArray;
in vec3 vP,vN,vT; in vec2 vU,vL; in vec4 vE; flat in vec3 vM; out vec4 o;
uniform sampler2DArray uA,uB; uniform sampler2D uK; uniform vec3 uC; uniform vec4 uL[8]; uniform vec3 uLc[8]; uniform vec4 uT; uniform vec3 uTp; uniform vec3 uS; uniform vec4 uM[16];
${SKY}${TONE}
void main(){float L=vM.x;int k=int(vM.y+.5);
 if(k==4){o=vec4(tone(sky(normalize(vP-uC))*1.4+.4*uSh),1.);return;}
 if(k==3){o=vec4(tone(vec3(1.,.80,.52)*5./uX.x),1.);return;}
 vec4 m=uM[int(L+.5)];vec3 N=normalize(vN),T=normalize(vT-N*dot(N,vT)),B=cross(N,T);
 vec4 tx=texture(uA,vec3(vU,L));if(tx.a<.5)discard;vec3 a=tx.rgb,b=texture(uA,vec3(vU*.23+vM.z*.37,L)).rgb;vec3 n=texture(uB,vec3(vU,L)).xyz*2.-1.;
 if(k==5&&dot(a,vec3(.3,.59,.11))>.5)discard;
 a=pow(a,vec3(2.2));b=pow(b,vec3(2.2));float lb=dot(b,vec3(.3,.59,.11))/m.z;a*=mix(1.,clamp(lb,.45,1.7),m.w);a*=.90+.20*fract(vM.z*7.137);
 vec3 V=uC-vP;float D=length(V);V/=D;
 if(vE.z>0.){vec2 q=min(vE.xy,vE.zw-vE.xy);vec2 fw=fwidth(vE.xy);bool uu=q.x<q.y;float d=uu?q.x:q.y,px=max(uu?fw.x:fw.y,.0006);float gr=clamp(lb,0.,1.6)-.6;
  if(k==0){float w=.0016+.0022*gr;float j=(1.-smoothstep(w,w+max(px*1.1,.0018),d))*min(1.,.22+1.6*w/px);a*=1.-.70*j;a*=1.-.20*exp(-d/.014)/(1.+px*90.);}
  else a*=1.+.30*exp(-d/.007)/(1.+px*160.);
  float sg=uu?(vE.x<vE.z*.5?-1.:1.):(vE.y<vE.w*.5?-1.:1.);float tl=(k==0?.75:1.1)*exp(-d/.007)/(1.+px*200.);if(uu)n.x+=sg*tl;else n.y+=sg*tl;}
 vec3 R=normalize(T*n.x+B*n.y+N*n.z);vec3 e=pow(texture(uK,vL).rgb,vec3(uS.y))*uS.x*uS.z;float le=dot(e,vec3(.3,.59,.11));
 e*=(1.+le*uX.x*.02)/(1.+le*uX.x*.17);le=dot(e,vec3(.3,.59,.11));float am=.45*le+.015,s0=am,s1=am;vec3 sp=vec3(0.);
 for(int i=0;i<8;i++){vec3 d=uL[i].xyz-vP;float r=dot(d,d)+.03,w=uL[i].w/r;d*=inversesqrt(r);float g=max(dot(N,d),0.);s0+=w*g;s1+=w*max(dot(R,d),0.)*step(.001,g);if(m.x>.02)sp+=uLc[i]*w*pow(max(dot(R,normalize(d+V)),0.),m.y)*step(.001,g);}
 float sh=clamp(le*1.15/s0,0.,1.);vec3 c=a*e*clamp(s1/s0,.42,1.9)+sp*m.x*sh*.42;
 vec3 d=uTp-vP;float r=dot(d,d);d*=inversesqrt(r);float cs=dot(-d,uT.xyz);float bm=smoothstep(.80,.985,cs)*(.62+.38*smoothstep(.965,.999,cs))+.05;float tw=uT.w*bm/(.55+r*.30)/uX.x;
 c+=tw*vec3(1.,.93,.80)*(a*max(dot(R,d),0.)+m.x*.35*pow(max(dot(R,normalize(d+V)),0.),m.y));
 c=mix(c,uHi.x>0.?mix(uSh*.8,vec3(.74,.55,.36)*length(uSh)*.5,.55):vec3(.55,.42,.28)*.35/uX.x*min(1.,le*uX.x+.06),uHi.x>0.?(1.-exp(-D*.0016))*min(1.,le*.5):1.-exp(-D*.0042));o=vec4(tone(c),1.);}`;
const VB=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,.99999,1.);}`;
const FB=`#version 300 es
precision highp float; out vec4 o; uniform mat3 uI; uniform vec2 uF;
${SKY}${TONE}
void main(){vec2 p=(gl_FragCoord.xy/uR*2.-1.)*uF;o=vec4(tone(sky(normalize(uI*vec3(p,1.)))),1.);}`;
const VQ=`#version 300 es
precision highp float; layout(location=0) in vec4 aS; layout(location=1) in float aK; uniform mat4 uV; uniform vec3 uRi,uUp,uC; uniform float uTm; out vec2 q; flat out float k; flat out float s;
void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;q=c;k=aK;s=fract(dot(aS.xyz,vec3(3.17,7.7,1.93)));vec3 p=aS.xyz;p+=normalize(uC-p)*(aK==0.?.14:.02);if(aK==1.)c*=vec2(1.,1.5);gl_Position=uV*vec4(p+(uRi*c.x+(aK==1.?vec3(0.,0.,1.):uUp)*c.y)*aS.w,1.);gl_Position.z-=.0006*gl_Position.w;}`;
const FQ=`#version 300 es
precision highp float; in vec2 q; flat in float k; flat in float s; uniform float uTm; uniform vec2 uX; out vec4 o;
void main(){float r=length(q);if(k==1.){float t=uTm*7.+s*40.;vec2 p=q*vec2(1.,1.5);p.x+=sin(t+p.y*5.)*.045*(p.y+.5)+sin(t*1.7)*.02;float y=p.y/.5;float w=.12*smoothstep(-1.,-.45,y)*(1.-smoothstep(-.3,1.25,y));float f=smoothstep(w+.05,w*.3,abs(p.x))*step(0.,w-.002)*step(-1.,y);vec3 c=mix(vec3(1.,.45,.10),vec3(1.,.88,.55),smoothstep(.10,.0,abs(p.x)))*f*2.2;c+=vec3(1.,.42,.12)*exp(-dot(p,p)*7.)*.42*(1.+.12*sin(t*1.3));o=vec4(c*smoothstep(1.,.7,r),1.);return;}
 float g=k==2.?exp(-r*r*3.2)*.55:exp(-r*r*26.)*.9+exp(-r*r*5.)*.13;o=vec4((k==2.?vec3(.86,.93,1.):vec3(1.,.72,.38))*g*smoothstep(1.,.75,r),1.);}`;
const VD=`#version 300 es
precision highp float; uniform mat4 uV; uniform vec3 uC; uniform vec4 uT; uniform float uTm,uPx; out float b;
float h(float n){return fract(sin(n*91.345)*47453.5);}
void main(){float i=float(gl_VertexID);vec3 B=vec3(3.2,3.2,2.4);vec3 p=vec3(h(i),h(i+.3),h(i+.7))*B+vec3(sin(uTm*.13+i),cos(uTm*.11+i*1.7),sin(uTm*.09+i*2.3))*.16+vec3(uTm*.03,0.,-uTm*.012);p=mod(p-uC,B)-B*.5+uC;vec3 d=p-uC;float r=length(d);float cs=dot(d/r,uT.xyz);b=smoothstep(.80,.98,cs)*uT.w*.20*smoothstep(1.7,.6,r)*smoothstep(.22,.5,r)*(.4+.6*h(i+5.));gl_Position=uV*vec4(p,1.);gl_PointSize=clamp(uPx*.0032*(.6+h(i+9.))/r,1.,7.);}`;
const FD=`#version 300 es
precision mediump float; in float b; out vec4 o; void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(vec3(1.,.92,.78)*b*smoothstep(1.,.1,r),1.);}`;
class View{
 constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!g)throw Error('webgl');
  this.an=g.getExtension('EXT_texture_filter_anisotropic');this.P=this.prog(VS,FS);this.B=this.prog(VB,FB);this.Q=this.prog(VQ,FQ);this.D=this.prog(VD,FD);this.em=g.createVertexArray();this.img={};this.res=1;this.site=null;}
 prog(v,f){const g=this.g,p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())console.error(g.getShaderInfoLog(h));g.attachShader(p,h);}g.linkProgram(p);const u={};const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i).name.replace('[0]','');u[a]=g.getUniformLocation(p,a);}return{p,u};}
 /* surfaces come as nets of points with a rectangle in the light picture; blocks are cut out of flat ones */
 build(J){const TL=J.tiles,ch=J.charts,W=J.lm[0],H=J.lm[1];let nv=0,ni=0;const plan=[];
  for(const c of ch){const nu=c[3],nr=c[4],o=12+3*nu*nr,nb=(c.length-o)/5;let a=nu,b=nr,m=1;if(nu===2&&nr===2){const e=k=>Math.abs(c[12+k]+c[21+k]-c[15+k]-c[18+k]);const sk=e(0)+e(1)+e(2)>30;if(nb)m=nb;else if(sk)a=b=9;}plan.push([a,b,m,o]);nv+=a*b*m;ni+=(a-1)*(b-1)*6*m;}
  const P=new Float32Array(nv*3),N=new Int8Array(nv*4),T=new Int8Array(nv*4),U=new Float32Array(nv*2),K=new Uint16Array(nv*2),E=new Uint16Array(nv*4),M=new Float32Array(nv*3),I=new Uint32Array(ni);let v=0,q=0;const tri=[];
  const hash=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s);};
  ch.forEach((c,ci)=>{const[mat,kd,seed,nu,nr,lx,ly,lw,lh,fl,u0,v0]=c;const kind=kd%10,sw=kd>9,[a,b,mm,o]=plan[ci],name=J.mats[mat];const pt=(i,j,k)=>c[12+3*(j*nu+i)+k]/1000;const lay=J.layer[name];const tl=TL[name],al=tl[2];const k2=name==='sky'?4:name==='glow'?3:kind;
   const bi=(s,t,r)=>{const x=s*(nu-1),y=t*(nr-1);let i=Math.min(nu-2,Math.floor(x)),j=Math.min(nr-2,Math.floor(y));const f=x-i,g=y-j;for(let k=0;k<3;k++)r[k]=(pt(i,j,k)*(1-f)+pt(i+1,j,k)*f)*(1-g)+(pt(i,j+1,k)*(1-f)+pt(i+1,j+1,k)*f)*g;return r;};
   const len=(p,r)=>Math.hypot(p[0]-r[0],p[1]-r[1],p[2]-r[2]);const A=[0,0,0],B=[0,0,0],C=[0,0,0],Dd=[0,0,0];bi(0,.5,A);bi(1,.5,B);bi(.5,0,C);bi(.5,1,Dd);let WU=0,WV=0;for(let i=0;i<nu-1;i++)WU+=Math.hypot(pt(i+1,0,0)-pt(i,0,0),pt(i+1,0,1)-pt(i,0,1),pt(i+1,0,2)-pt(i,0,2));for(const y of nr>2?[nr>>1,nr-1]:[nr-1]){let z=0;for(let i=0;i<nu-1;i++)z+=Math.hypot(pt(i+1,y,0)-pt(i,y,0),pt(i+1,y,1)-pt(i,y,1),pt(i+1,y,2)-pt(i,y,2));WU=Math.max(WU,z);}for(let j=0;j<nr-1;j++)WV+=Math.hypot(pt(0,j+1,0)-pt(0,j,0),pt(0,j+1,1)-pt(0,j,1),pt(0,j+1,2)-pt(0,j,2));
   for(let m=0;m<mm;m++){let s0=0,s1=1,t0=0,t1=1,id=0;if(mm>1||c.length>o){const h=o+5*m;s0=c[h]/16384;s1=c[h+1]/16384;t0=c[h+2]/16384;t1=c[h+3]/16384;id=c[h+4];}const q0=Math.max(0,s0),q1=Math.min(1,s1),r0=Math.max(0,t0),r1=Math.min(1,t1),sd=seed+id*13.7,pn=mm===1&&kind===1,ou=(al?0:hash(sd))+(al||pn?u0/1000/tl[0]:0),ov=(al?0:hash(sd+.5))+(al||pn?v0/1000/tl[1]:0);const bw=(s1-s0)*WU,bh=(t1-t0)*WV,ed=(kind===0||kind===2)&&a===2&&b===2?1:0;const st=v;
    for(let j=0;j<b;j++)for(let i=0;i<a;i++){const f=a>1?i/(a-1):0,g=b>1?j/(b-1):0,s=q0+(q1-q0)*f,t=r0+(r1-r0)*g;bi(s,t,A);P[v*3]=A[0];P[v*3+1]=A[1];P[v*3+2]=A[2];const xu=(s-s0)*WU,xv=(t-t0)*WV,uu=al||a>2?s*WU:xu,vv=al||b>2?t*WV:xv;U[v*2]=ou+(sw?vv:uu)/tl[0];U[v*2+1]=ov+(sw?uu:vv)/tl[1];K[v*2]=Math.round((lx+.5+s*(lw-1))/W*65535);K[v*2+1]=Math.round((ly+.5+t*(lh-1))/H*65535);if(ed){E[v*4]=Math.min(65535,xu*500);E[v*4+1]=Math.min(65535,xv*500);E[v*4+2]=Math.min(65535,bw*500);E[v*4+3]=Math.min(65535,bh*500);}M[v*3]=lay;M[v*3+1]=k2;M[v*3+2]=hash(sd+.9);v++;}
    const nor=(i,j)=>{let i0=Math.max(0,i-1),i1=Math.min(a-1,i+1);const j0=Math.max(0,j-1),j1=Math.min(b-1,j+1);if(fl&2&&(i===0||i===a-1)){i0=a-2;i1=1;}const g=(x,y,k)=>P[(st+y*a+x)*3+k];let u=[0,1,2].map(k=>g(i1,j,k)-g(i0,j,k)),w=[0,1,2].map(k=>g(i,j1,k)-g(i,j0,k));if(Math.hypot(...u)<1e-5){const y=j?j-1:j+1;u=[0,1,2].map(k=>g(i1,y,k)-g(i0,y,k));}if(Math.hypot(...w)<1e-5){const x=i?i-1:i+1;w=[0,1,2].map(k=>g(x,j1,k)-g(x,j0,k));}const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;if(sw)u=w;const z=Math.hypot(...u)||1;return[n.map(x=>x/l),u.map(x=>x/z)];};
    for(let j=0;j<b;j++)for(let i=0;i<a;i++){const[n,u]=nor(i,j),z=st+j*a+i;for(let k=0;k<3;k++){N[z*4+k]=Math.round(n[k]*127);T[z*4+k]=Math.round(u[k]*127);}}
    for(let j=0;j<b-1;j++)for(let i=0;i<a-1;i++){const z=st+j*a+i;I[q++]=z;I[q++]=z+1;I[q++]=z+a+1;I[q++]=z;I[q++]=z+a+1;I[q++]=z+a;}}
   if(k2<3||k2===6)for(let j=0;j<nr-1;j++)for(let i=0;i<nu-1;i++)for(const w of[[0,0,1,0,1,1],[0,0,1,1,0,1]])for(let k=0;k<6;k+=2)tri.push(pt(i+w[k],j+w[k+1],0),pt(i+w[k],j+w[k+1],1),pt(i+w[k],j+w[k+1],2));
  });this.tri=new Float32Array(tri);return{P,N,T,U,K,E,M,I};}
 load(J,lm,tex){const g=this.g;if(this.site)this.drop();const b=this.build(J),S=this.site={J,buf:[],n:b.I.length};S.vao=g.createVertexArray();g.bindVertexArray(S.vao);const at=(i,d,n,t,z)=>{const x=g.createBuffer();S.buf.push(x);g.bindBuffer(g.ARRAY_BUFFER,x);g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,t,z,(t===g.BYTE)?4:0,0);};
  at(0,b.P,3,g.FLOAT,false);at(1,b.N,3,g.BYTE,true);at(2,b.T,3,g.BYTE,true);at(3,b.U,2,g.FLOAT,false);at(4,b.K,2,g.UNSIGNED_SHORT,true);at(5,b.E,4,g.UNSIGNED_SHORT,true);at(6,b.M,3,g.FLOAT,false);const ib=g.createBuffer();S.buf.push(ib);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,b.I,g.STATIC_DRAW);g.bindVertexArray(null);
  const n=tex.length,sz=tex[0]?tex[0][0].width:4,lv=Math.floor(Math.log2(sz))+1;S.tx=[0,1].map(q=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D_ARRAY,t);g.texStorage3D(g.TEXTURE_2D_ARRAY,lv,g.RGBA8,sz,sz,Math.max(1,n));g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);tex.forEach((p,i)=>g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,i,sz,sz,1,g.RGBA,g.UNSIGNED_BYTE,p[q]));g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.generateMipmap(g.TEXTURE_2D_ARRAY);g.texParameteri(g.TEXTURE_2D_ARRAY,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);if(this.an)g.texParameterf(g.TEXTURE_2D_ARRAY,this.an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(q?4:8,g.getParameter(this.an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t;});
  S.lm=g.createTexture();g.bindTexture(g.TEXTURE_2D,S.lm);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,lm);for(const[a,c]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,c);
  const sp=[];for(const s of J.spr||[])sp.push(s[1],s[2],s[3],s[4],{b:0,f:1,d:2}[s[0]]);S.ns=sp.length/5;if(S.ns){S.sv=g.createVertexArray();g.bindVertexArray(S.sv);const x=g.createBuffer();S.buf.push(x);g.bindBuffer(g.ARRAY_BUFFER,x);g.bufferData(g.ARRAY_BUFFER,new Float32Array(sp),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,20,0);g.vertexAttribDivisor(0,1);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,1,g.FLOAT,false,20,16);g.vertexAttribDivisor(1,1);g.bindVertexArray(null);}
  const mt=new Float32Array(64);J.mats.forEach(m=>{const l=J.layer[m];if(l>=0){const t=J.tiles[m];mt.set([t[3],t[4],t[5],t[2]?.18:.5],l*4);}});S.mt=mt;}
 drop(){const g=this.g,S=this.site;S.buf.forEach(b=>g.deleteBuffer(b));g.deleteVertexArray(S.vao);if(S.sv)g.deleteVertexArray(S.sv);S.tx.forEach(t=>g.deleteTexture(t));g.deleteTexture(S.lm);this.site=null;}
 size(w,h,d){const c=this.cv,W=Math.max(2,Math.round(w*d)),H=Math.max(2,Math.round(h*d));if(c.width!==W||c.height!==H){c.width=W;c.height=H;}}
 draw(c){/* c: pos, yaw, pitch, roll, fov, ex, torch, tdir, time, flick */const g=this.g,S=this.site,J=S.J,W=this.cv.width,H=this.cv.height;g.viewport(0,0,W,H);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);g.clearColor(.012,.009,.006,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),sp=Math.sin(c.pitch),cp=Math.cos(c.pitch),f=[sy*cp,cy*cp,sp];let r=[cy,-sy,0],u=[-sy*sp,-cy*sp,cp];const cr=Math.cos(c.roll||0),sr=Math.sin(c.roll||0);const r2=r.map((v,i)=>v*cr+u[i]*sr);u=u.map((v,i)=>v*cr-r[i]*sr);r=r2;const p=c.pos,t=Math.tan(c.fov/2),as=W/H,n=.06,fa=700,A=1/(t*as),B=1/t,C=(fa+n)/(n-fa),D=2*fa*n/(n-fa),dt=a=>-(a[0]*p[0]+a[1]*p[1]+a[2]*p[2]);
  const V=new Float32Array([r[0]*A,u[0]*B,-f[0]*C,f[0],r[1]*A,u[1]*B,-f[1]*C,f[1],r[2]*A,u[2]*B,-f[2]*C,f[2],dt(r)*A,dt(u)*B,-dt(f)*C+D,dt(f)]);this.V=V;this.f=f;this.r=r;this.u=u;this.tn=[t*as,t];
  const sk=J.sky||[1.5,2.0,3.1,3.4,3.0,2.5],sd=J.sun?[Math.sin(J.sun[0]*.0174533)*Math.cos(J.sun[1]*.0174533),Math.cos(J.sun[0]*.0174533)*Math.cos(J.sun[1]*.0174533),Math.sin(J.sun[1]*.0174533)]:[0,0,-1],hi=J.hills||[0,0,0,0];
  const env=q=>{g.uniform3f(q.uSz,sk[0],sk[1],sk[2]);g.uniform3f(q.uSh,sk[3],sk[4],sk[5]);g.uniform3f(q.uSd,...sd);g.uniform4f(q.uHi,...hi);g.uniform2f(q.uX,c.ex,c.time);g.uniform2f(q.uR,W,H);};
  if(J.open){const q=this.B;g.useProgram(q.p);env(q.u);g.uniformMatrix3fv(q.u.uI,false,new Float32Array([...r,...u,...f]));g.uniform2f(q.u.uF,t*as,t);g.depthMask(false);g.bindVertexArray(this.em);g.drawArrays(g.TRIANGLES,0,3);g.depthMask(true);}
  const q=this.P;g.useProgram(q.p);env(q.u);g.uniformMatrix4fv(q.u.uV,false,V);g.uniform3f(q.u.uC,...p);g.uniform3f(q.u.uS,J.lm[2],J.lm[3],c.flick||1);g.uniform4fv(q.u.uM,S.mt);g.uniform4f(q.u.uT,...c.tdir,c.torch);g.uniform3f(q.u.uTp,p[0]+r[0]*.2-u[0]*.16,p[1]+r[1]*.2-u[1]*.16,p[2]+r[2]*.2-u[2]*.16);
  const La=new Float32Array(32),Lc=new Float32Array(24);(J.lamps||[]).map(l=>[(l[0]-p[0])**2+(l[1]-p[1])**2+(l[2]-p[2])**2,l]).sort((a,b)=>a[0]-b[0]).slice(0,9).forEach(([d,l],i,arr)=>{if(i>7)return;const lim=arr[8]?arr[8][0]:1e9,k=Math.max(0,Math.min(1,(lim-d)/(lim*.35+.01))),m=.3*l[4]+.59*l[5]+.11*l[6];La.set([l[0],l[1],l[2],m*k],i*4);Lc.set([l[4]/m,l[5]/m,l[6]/m],i*3);});g.uniform4fv(q.u.uL,La);g.uniform3fv(q.u.uLc,Lc);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D_ARRAY,S.tx[0]);g.uniform1i(q.u.uA,0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D_ARRAY,S.tx[1]);g.uniform1i(q.u.uB,1);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,S.lm);g.uniform1i(q.u.uK,2);g.bindVertexArray(S.vao);g.drawElements(g.TRIANGLES,S.n,g.UNSIGNED_INT,0);
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.depthMask(false);g.disable(g.CULL_FACE);if(S.ns){const z=this.Q;g.useProgram(z.p);g.uniformMatrix4fv(z.u.uV,false,V);g.uniform3f(z.u.uRi,...r);g.uniform3f(z.u.uUp,...u);g.uniform3f(z.u.uC,...p);g.uniform1f(z.u.uTm,c.time);g.bindVertexArray(S.sv);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,S.ns);}
  if(c.torch>.02){const z=this.D;g.useProgram(z.p);g.uniformMatrix4fv(z.u.uV,false,V);g.uniform3f(z.u.uC,...p);g.uniform4f(z.u.uT,...c.tdir,c.torch);g.uniform1f(z.u.uTm,c.time);g.uniform1f(z.u.uPx,H/t);g.bindVertexArray(this.em);g.drawArrays(g.POINTS,0,110);}
  g.depthMask(true);g.bindVertexArray(null);}
 project(p){const V=this.V,w=V[3]*p[0]+V[7]*p[1]+V[11]*p[2]+V[15];if(w<.05)return null;return[(V[0]*p[0]+V[4]*p[1]+V[8]*p[2]+V[12])/w*.5+.5,.5-(V[1]*p[0]+V[5]*p[1]+V[9]*p[2]+V[13])/w*.5,w];}
 ray(x,y){const a=(x*2-1)*this.tn[0],b=(1-y*2)*this.tn[1],d=[0,1,2].map(i=>this.f[i]+this.r[i]*a+this.u[i]*b),l=Math.hypot(...d);return d.map(v=>v/l);}
 /* nearest surface along a ray */
 cast(o,d,mx=1e9){const T=this.tri;let best=mx;for(let i=0;i<T.length;i+=9){const ax=T[i],ay=T[i+1],az=T[i+2],e1x=T[i+3]-ax,e1y=T[i+4]-ay,e1z=T[i+5]-az,e2x=T[i+6]-ax,e2y=T[i+7]-ay,e2z=T[i+8]-az,px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,de=e1x*px+e1y*py+e1z*pz;if(de<1e-9)continue;const f=1/de,sx=o[0]-ax,sy=o[1]-ay,sz=o[2]-az,u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(d[0]*qx+d[1]*qy+d[2]*qz);if(v<0||u+v>1)continue;const t=f*(e2x*qx+e2y*qy+e2z*qz);if(t>.02&&t<best)best=t;}return best;}
}
