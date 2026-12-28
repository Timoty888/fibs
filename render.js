// staršie telefóny (iPhone 6s a 7 s iOS 15) nevedia nakresliť obdĺžnik s oblými rohmi, niektoré levely by im spadli
CanvasRenderingContext2D.prototype.roundRect ||= function (x, y, w, h, q = 0) {
  const l = [].concat(q), m = Math.min(Math.abs(w), Math.abs(h)) / 2, [a, b, c, d] = [l[0], l[1] ?? l[0], l[2] ?? l[0], l[3] ?? l[1] ?? l[0]].map(v => Math.min(m, +v || 0));
  this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath();
};
// WebGL2 vykresľovanie: HDR scéna, dynamické svetlá na skle, žiara (bloom) a tlakové vlny.
const VS = `#version 300 es
layout(location=0) in vec2 q; layout(location=1) in vec2 c; layout(location=2) in vec2 h; layout(location=3) in float r;
layout(location=4) in vec4 uv; layout(location=5) in vec4 col; layout(location=6) in vec4 p;
uniform vec2 V; out vec2 vq,vuv,vw; out vec4 vc,vp;
void main(){ float s=sin(r),k=cos(r); vec2 d=q*h; d=vec2(d.x*k-d.y*s,d.x*s+d.y*k); vec2 w=c+d; vw=w; vq=q;
 vuv=mix(uv.xy,uv.zw,q*.5+.5); vc=col; vp=p; gl_Position=vec4(w.x/(V.x*.5),1.-2.*w.y/V.y,0,1); }`;
const FULL = `#version 300 es
layout(location=0) in vec2 q; out vec2 uv; void main(){ uv=q*.5+.5; gl_Position=vec4(q,0,1); }`;
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; out vec4 o;`;
const LIGHTS = `uniform vec4 LP[8]; uniform vec3 LC[8]; uniform int NL;`;
// p: x = záblesk, y = citlivosť na svetlá, w = 1 -> aditívne
const FS_SPRITE = HEAD + LIGHTS + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform sampler2D T;
void main(){ vec4 t=texture(T,vuv); float a=t.a; vec3 b=a>.001?pow(min(t.rgb/a,1.),vec3(2.2)):vec3(0.); vec3 c=b*vc.rgb+vp.x;
 if(vp.y>0.) for(int i=0;i<NL;i++){ float d=length(LP[i].xy-vw)/LP[i].z; c+=(b+.02)*LC[i]*vp.y/(1.+d*d*7.); }
 a*=vc.a; o=vec4(c*a,a*(1.-vp.w)); }`;
// guľôčka: uv.xy = plynulý snímok náklonu, uv.z = druh; p: x záblesk, y žiara, z orezanie zhora
const FS_MARBLE = HEAD + LIGHTS + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform sampler2D T; uniform vec2 G; uniform float time,aim,skin; uniform vec4 CL; uniform vec3 AP;
flat in vec4 vk;
float hs(vec2 v){ vec3 a=fract(vec3(v.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float ns(vec2 v){ vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
// druhy skla (look.js): symbol v strede ostáva vždy čitateľný a farba guľky tiež
vec3 glass(vec3 c,vec3 b,vec2 p,float r,float rim,vec3 col){ float sy=smoothstep(.30,.62,min(b.r,min(b.g,b.b))); vec2 ti=(vk.xy-3.)*.12,q=p+ti*(1.-r*r*.6); float an=atan(q.y,q.x),z=sqrt(max(0.,1.-r*r));
 if(skin<1.5){ float s=smoothstep(-.16,.16,sin(an*6.+r*3.6+ti.x*6.)-.12),m=smoothstep(.66,.95,r); vec3 w=vec3(1.05,.98,.95)*(.50+.68*z)+col*.24+c*.08; c*=1.04+.16*(1.-s)*m; return mix(c,w,s*m*.72*(1.-sy))+vec3(1.,.95,.9)*pow(max(0.,1.-length(p-vec2(-.40,-.56))*2.2),2.)*.55*(1.-sy); }
 if(skin<2.5){ float n=ns(q*7.+vk.z*9.),f=smoothstep(.52,1.02,r+(n-.5)*.42); vec2 g=floor(q*17.); float h=hs(g+vk.z*31.),tw=pow(.5+.5*sin(time*2.6+h*40.),10.); vec2 e=fract(q*17.)-.5; float sp=smoothstep(.30,.0,length(e))*step(.86,h)*(.35+1.6*tw); c=mix(c,c*.42+vec3(.42,.58,.80)*(.55+.5*n),f*.78*(1.-sy*.6)); return c+vec3(.8,1.05,1.3)*sp*smoothstep(.25,.6,r)*(1.-sy); }
 if(skin<3.5){ float f=r*2.1+.35*sin(q.x*3.4+time*.7)+.35*cos(q.y*3.-time*.55)+vk.z*.21; vec3 ir=.5+.5*cos(6.2832*(f*.62+vec3(0.,.34,.67))); c=mix(c,c*(.50+.95*ir),.75*smoothstep(.1,.8,r)*(1.-sy)); return c+ir*(rim*rim*.62+.05)*(1.-sy*.7); }
 if(skin<4.5){ vec2 g=floor(q*7.+20.); float h=hs(g+vk.z*17.); vec2 e=fract(q*7.+20.)-.5-vec2(hs(g+3.)-.5,hs(g+7.)-.5)*.6; float st=(smoothstep(.16,.0,length(e))+.6*smoothstep(.34,.0,abs(e.x)*6.+abs(e.y))+.6*smoothstep(.34,.0,abs(e.y)*6.+abs(e.x)))*step(.72,h)*(.35+.65*pow(.5+.5*sin(time*(1.2+h*2.)+h*50.),2.)); float s2=smoothstep(.12,.36,min(b.r,min(b.g,b.b))); vec3 d=vec3(.004,.002,.020)+c*.012; d+=col*(1.1*smoothstep(.84,.99,r)+.05*pow(r,3.)); d+=vec3(1.2,1.1,1.4)*st*(1.-s2)*smoothstep(1.,.8,r); d+=vec3(.55,.6,.9)*pow(max(0.,1.-length(p-vec2(-.42,-.50))*2.3),2.)*.5; return mix(d,(col*1.15+.20)*(.18+1.25*pow(dot(b,vec3(.33)),1.25)),s2); }
 if(skin<5.5){ vec2 w=q*4.4+20.+vk.z*3.; float a=ns(w),b2=ns(w*2.3+9.),d2=ns(w*5.3+3.),f=a*.56+b2*.30+d2*.14,fl=smoothstep(.612,.632,f),sh=pow(.5+.5*sin(b2*9.+a*14.+time*1.2+(ti.x+ti.y)*20.),3.); vec3 gd=mix(vec3(.78,.34,.03),vec3(1.75,1.22,.42),clamp(sh*.9+(d2-.35)*.5+(z-.5)*.35,0.,1.)); float k=(1.-sy)*smoothstep(1.,.92,r)*smoothstep(.34,.56,r); c*=1.-.35*k*smoothstep(.575,.612,f); return mix(c,gd,fl*k); }
 if(skin<6.5){ float n=abs(ns(q*2.3+20.+vec2(time*.09,vk.z*7.))-.5)*2.,n2=abs(ns(q*4.6+40.-vec2(time*.12,vk.z*5.))-.5)*2.; float v=pow(1.-n,26.)+.55*pow(1.-n2,30.),h2=pow(1.-n,7.),pu=.7+.3*sin(time*1.7+vk.z*1.3); float s2=smoothstep(.14,.40,min(b.r,min(b.g,b.b))); vec3 d=c*(.50+.20*dot(p,p))+col*.05; d+=col*h2*.55*pu; d+=(col*.5+vec3(1.05,1.,1.15))*v*pu*(.35+.75*z); d+=col*pow(rim,2.)*.34; return mix(d,c*1.08,s2); }
 float l=dot(b,vec3(.30,.50,.20)); float s2=smoothstep(.14,.38,min(b.r,min(b.g,b.b))); vec3 pe=(vec3(.17)+col*.62+c*.22)*(.40+.62*z); float f=an*.5+r*2.+(ti.x-ti.y)*4.; vec3 ir=.5+.5*cos(6.2832*(f*.55+vec3(0.,.12,.32))); pe+=ir*vec3(.42,.30,.50)*(.10+rim*.95)*(.35+z); pe+=vec3(.8)*pow(max(0.,1.-length(p-vec2(-.36,-.46))*1.9),3.); return mix(pe,c*1.12+.04,s2*.92); }
vec4 tile(float idx,vec2 l){ vec2 g=vec2(mod(idx,G.x),floor(idx/G.x)); return texture(T,(g+clamp(l,.004,.996))/G); }
void main(){ vec2 l=vq*.5+.5; vec2 f=clamp(vk.xy,0.,6.),i=min(floor(f),5.),w=f-i; float k=vk.z*49.;
 vec4 t=mix(mix(tile(k+i.y*7.+i.x,l),tile(k+i.y*7.+i.x+1.,l),w.x),mix(tile(k+i.y*7.+i.x+7.,l),tile(k+i.y*7.+i.x+8.,l),w.x),w.y);
 float a=t.a; if(a<.004) discard; vec3 b=pow(min(t.rgb/a,1.),vec3(2.2)); vec2 p=vq*1.1; float r2=dot(p,p),r=sqrt(r2); vec3 n=vec3(p,sqrt(max(0.,1.-r2)));
 vec3 c=b*1.06; float rim=smoothstep(.55,1.,r); if(skin>.5&&vk.z<4.5) c=glass(c,b,p,r,rim,vc.rgb);
 c+=vc.rgb*vp.y*(.30+1.25*rim*rim)+b*vp.y*.75;
 float s=fract((vw.x+vw.y*1.0)/2600.-time*.13); float band=smoothstep(.0,.03,s)*smoothstep(.075,.035,s); c+=band*(.10+.55*pow(max(0.,1.-abs(p.x+p.y)*.9),2.))*(1.-rim*.4)*vec3(1.,.97,.92)*.34;
 if(vk.z>4.5){ float an=atan(p.y,p.x); float sw=pow(.5+.5*sin(an*2.+time*4.+r*5.),6.); c+=vc.rgb*sw*rim*1.5+vc.rgb*.18*(.5+.5*sin(time*5.)); }
 for(int j=0;j<NL;j++){ vec3 L=vec3(LP[j].xy-vw,90.); float d=length(L)/LP[j].z; L=normalize(L); float at=1./(1.+d*d*5.); vec3 H=normalize(L+vec3(0,0,1)); float sp=pow(max(0.,dot(n,H)),70.)*1.6; float back=pow(max(0.,dot(vec3(-n.xy,n.z),L)),3.)*.35; float df=max(0.,dot(n,L)); c+=LC[j]*at*(sp+b*(df*.6+back)+rim*df*.18); }
 if(aim>0.){ float d=length(vw-AP.xy); float in_=smoothstep(AP.z+14.,AP.z-14.,d); c=mix(c*(1.-.58*aim),c*(1.+.10*aim),in_); }
 if(vp.w>0.){ float g=dot(c,vec3(.40,.45,.15)); c=mix(c,mix(vec3(g),c,.10)*vec3(.35,.40,.66)*(1.-.35*rim)+vec3(.05,.07,.15)*rim*rim,vp.w); }
 c=mix(c,vc.rgb*2.3+.85,vp.x); a*=vc.a*(vp.z>0.?1.:smoothstep(CL.y-6.,CL.y+34.,vw.y)*(1.-smoothstep(CL.w-34.,CL.w+6.,vw.y))*smoothstep(CL.x-4.,CL.x+20.,vw.x)*(1.-smoothstep(CL.z-20.,CL.z+4.,vw.x))); o=vec4(c*a,a); }`;
const VS_MARBLE = VS.replace('out vec4 vc,vp;', 'out vec4 vc,vp; flat out vec4 vk;').replace('vc=col;', 'vc=col; vk=uv;');
const NOISE = `uniform sampler2D N; float fbm(vec2 p){ return texture(N,p).r*.52+texture(N,p*2.03+.31).g*.27+texture(N,p*4.1+.7).b*.14+texture(N,p*8.3+.13).a*.07; }`;
const FS_ORB = HEAD + NOISE + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform float time,charge,full,slosh; uniform vec3 CA,CB,CC;
void main(){ vec2 p=vq*1.12; float r=length(p); float a=1.-smoothstep(.985,1.0,r); if(a<=0.) discard; float z=sqrt(max(0.,1.-r*r));
 vec2 e=p*(.62+.38*r*r); float lev=1.02-2.04*clamp(charge*1.02,0.,1.); float wv=(sin(p.x*4.+time*2.6)*.028+sin(p.x*7.-time*3.7)*.016)*(1.+slosh*3.)+slosh*.22*p.x*sin(time*9.);
 vec3 liq=mix(CB*CB*.10+vec3(.012,.0,.05),CA*CA*.14+vec3(.02,.0,.04),smoothstep(-1.,1.,p.y)); float vein=0.,sw=1.6*(1.-r)+slosh*.5*sin(time*5.);
 for(int i=0;i<3;i++){ float f=float(i),k=1.-.22*f; float an=time*(.22+.09*f)*(i==1?-1.:1.)+sw*(i==1?-1.:1.)+f*2.1; float cs=cos(an),sn=sin(an); vec2 q=mat2(cs,-sn,sn,cs)*(e*k)+vec2(.02,-.03)*time*(1.+f); vec2 wq=q+.42*vec2(fbm(q*.10+f*.21+time*.006)-.5,fbm(q*.10+.6-f*.17-time*.005)-.5)*4.;
  float n=fbm(wq*.115+f*.37); float d=smoothstep(.44,.72,n); vec3 cc=i==0?CA:i==1?CB:CC; cc*=cc; liq=mix(liq,cc*.86,d*d*.93); float ri=1.-smoothstep(0.,.055,abs(n-.53)); ri*=ri; vein+=ri*(.55-.12*f); liq+=(cc+.05)*ri*(.34-.06*f); }
 for(int i=0;i<2;i++){ float f=float(i); float a2=time*(.10+.07*f); vec2 q=mat2(cos(a2),-sin(a2),sin(a2),cos(a2))*e*(6.+4.*f)+f*7.3; vec2 g=floor(q),u=fract(q)-.5; vec4 h=texture(N,(g*7.+3.5)/256.); float s1=fract(h.r*17.+h.g*9.),s2=fract(h.b*23.+h.a*5.); vec2 of=vec2(s1,s2)*.6-.3; float tw=pow(.5+.5*sin(time*(2.+4.*s1)+s2*40.),3.); liq+=vec3(1.,.95,.86)*smoothstep(.16,.0,length(u-of))*tw*step(.42,s2)*(1.1-.3*f)*z; }
 liq=max(vec3(0.),mix(vec3(dot(liq,vec3(.33))),liq,1.45)); liq*=.70+.40*min(1.,max(liq.r,max(liq.g,liq.b))); float core=exp(-r*r*5.); liq+=(mix(CA,CC,.4)*.8+.10)*core*(.10+full*(.85+.30*sin(time*7.))); liq*=.72+.42*z; liq*=1.+full*(.28+.14*sin(time*7.));
 vec3 emp=mix(vec3(.030,.026,.11),vec3(.10,.085,.30),pow(r,3.))+vec3(.04,.05,.13)*(1.-p.y)*.5;
 float hw=sqrt(max(0.,1.-lev*lev)); float ys=lev+wv; float inl=smoothstep(-.012,.012,p.y-ys); vec3 c=mix(emp,liq,inl);
 float el=length(vec2(p.x/max(hw,.01),(p.y-ys)/(max(hw,.01)*.16))); float top=smoothstep(1.,.93,el)*step(.02,charge)*(1.-full); c=mix(c,mix(CA*CA,CB*CB,.45)*.70+.05+vein*.18,top*.85); c+=mix(CA,vec3(1.),.4)*smoothstep(.10,.0,abs(el-1.))*top*.9*0.+0.;
 for(int i=0;i<7;i++){ float f=float(i); float sp=fract(time*(.10+.03*f)+f*.37); vec2 bp=vec2(sin(f*2.4+time*.7)*.55,1.-sp*2.); float d=length(p-bp); c+=(CB+.4)*smoothstep(.035,.012,d)*inl*1.3; }
 c*=1.-.45*smoothstep(.72,1.,r); vec3 rimc=mix(vec3(.45,.55,1.),mix(CA,CB,.5)+.25,charge); c+=rimc*pow(r,9.)*(.55+.5*charge);
 float an=atan(-p.y,p.x); float hi=smoothstep(.56,.66,r)*(1.-smoothstep(.80,.89,r))*(1.-smoothstep(.22,.62,abs(an-2.13))); c=mix(c,vec3(1.35),hi*.86);
 float dome=(1.-smoothstep(.7,1.,length(vec2(p.x/.8,(p.y+.38)/.52)))); c+=dome*.055; c=mix(c,vec3(1.3),(1.-smoothstep(.035,.07,length(p-vec2(-.72,-.15))))*.85);
 float b2=smoothstep(.84,.90,r)*(1.-smoothstep(.94,.985,r))*(1.-smoothstep(.2,.95,abs(an+.95))); c+=b2*(.35+rimc*.6);
 if(vp.y>0.){ float g=dot(c,vec3(.35,.45,.20)); c=mix(c,vec3(g)*vec3(.40,.44,.62)+vec3(.012,.014,.03),vp.y); }
 if(vp.z>0.){ vec2 q=p-vec2(.03*sin(time*1.3),.16+.03*sin(time*1.9)); float d=dot(q,q),fl=.82+.18*sin(time*5.)*sin(time*3.1); c+=(vec3(2.3,.95,.22)*exp(-d*60.)+vec3(1.25,.34,.06)*exp(-d*11.)+vec3(.50,.10,.03)*exp(-d*3.))*fl*vp.z; }
 c+=vp.x; a*=vc.a; o=vec4(c*a,a); }`;
const FS_BG = HEAD + NOISE + `in vec2 uv; uniform vec2 V; uniform float time,wy,win,al,full,wheel,clock,dim,dawn,snow,kal,grey,rain; uniform vec4 R; uniform vec3 GP; uniform sampler2D B,LA,LB,MK; uniform vec4 BD,WH,CK; uniform vec2 MO; uniform sampler2D RU,RM; uniform float ru,pu;
float h1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 sky(vec2 w){ float y=clamp(w.y/(wy*.92),0.,1.); vec3 c=mix(vec3(.014,.010,.070),vec3(.052,.030,.215),smoothstep(0.,.42,y)); c=mix(c,vec3(.235,.080,.360),smoothstep(.30,.72,y)); c=mix(c,vec3(.86,.30,.30),smoothstep(.62,1.02,y)*.85);
 vec2 sp=w/9.; vec2 id=floor(sp); float s=h1(id); if(s>.984){ vec2 f=fract(sp)-.5-(vec2(h1(id+3.),h1(id+7.))-.5)*.6; float tw=.55+.45*sin(time*(1.5+3.*h1(id+1.))+s*600.); c+=vec3(.9,.92,1.)*smoothstep(.17,.0,length(f))*tw*(1.-smoothstep(.25,.8,y))*(.5+1.6*h1(id+5.)); }
 vec2 m=(w-MO)/52.; float md=length(m); float mo=smoothstep(1.02,.97,md); float cr=fbm(m*.07+.2); vec3 mc=vec3(1.,.93,.80)*(.78+.5*(cr-.35));
 float cl=fbm(vec2(w.x*.00042+time*.0016,w.y*.0014)); float cl2=fbm(vec2(w.x*.00095-time*.0010,w.y*.0030+.4)); float cd=smoothstep(.46,.72,cl*.62+cl2*.46);
 c=mix(c,mc,mo); c+=vec3(.55,.42,.75)*.42/(1.+md*md*.55)*(1.-mo*.7);
 c=mix(c,mix(vec3(.16,.09,.34),vec3(.95,.42,.42),smoothstep(.35,1.,y))*(.75+.6/(1.+md*md*.12)),cd*.52);
 float x=w.x*.0011; float cu=fbm(vec2(x*.16+time*.004,.3)); for(int i=0;i<2;i++){ float f=float(i); float yy=.30+.16*f+.34*(fbm(vec2(x*.10+f*.37+time*.0035,.7+f*.2))-.5); float d=(yy-y)*7.; float cv=exp(-max(d,0.)*1.1)*smoothstep(-.35,.15,d); float st=.66+.68*fbm(vec2(x*1.3+f*.5+y*(.55-1.1*f)+time*.010,.15)); c+=mix(vec3(.10,.95,.62),vec3(.55,.20,1.),clamp(d*.42+f*.25,0.,1.))*cv*st*st*cu*(.05+.62*al*al); }
 c+=win*vec3(.16,.05,.10)*smoothstep(.2,1.,y);
 if(dawn>.001){ vec3 d=mix(vec3(.09,.22,.56),vec3(.40,.44,.80),smoothstep(0.,.50,y)); d=mix(d,vec3(1.15,.62,.62),smoothstep(.36,.78,y)); d=mix(d,vec3(1.75,.98,.42),smoothstep(.72,1.05,y)); d=mix(d,mix(vec3(1.05,.62,.80),vec3(1.7,1.10,.70),smoothstep(.3,1.,y)),cd*.62); // ráno z fľaše
  vec2 q=(w-vec2(-V.x*.16,wy*(.95-.72*dawn)))/62.; float r=length(q); d+=vec3(1.6,.95,.40)*(.95/(1.+r*r*.16)+.22/(1.+r*r*.012)); d=mix(d,vec3(2.3,1.75,1.0),smoothstep(1.04,.96,r)); c=mix(c,d,dawn); }
 if(grey>.001){ vec3 d=mix(vec3(.17,.20,.30),vec3(.44,.45,.53),smoothstep(0.,.95,y)); d=mix(d,mix(vec3(.24,.27,.36),vec3(.56,.55,.60),smoothstep(.2,1.,y)),cd*.8); c=mix(c,d,grey); } // sivé ráno a roky bez opatery (úvod)
 return c; }
// v širokom zobrazení sa mesto uprostred roztvorí, aby veža aj koleso neostali za doskou
float tx(float x){ float q=x-R.x; return GP.z+(q<-GP.x?q+GP.x:q>GP.y?q-GP.y:0.)/R.z; }
vec3 p22(vec3 c){ return pow(c,vec3(2.2)); }
// schátrané mesto (ruin.js): RM.r = koľko je na tomto mieste opravené, RM.g = kde sa práve pracuje, pu = pohľad na prvú noc
vec4 house(vec2 t){ vec4 b=texture(B,t); if(ru>.5) b=mix(texture(RU,t),b,texture(RM,t).r*(1.-pu)); return b; }
vec4 town(vec2 w,out vec3 lit){ vec2 t=vec2(tx(w.x),(w.y-R.y)/R.w); lit=vec3(0.); if(t.y<0.004||t.y>1.) return vec4(0.); vec4 b=texture(B,t); float rr=1.,he=0.,gap=1.; if(ru>.5){ vec2 q=texture(RM,t).rg; vec4 b0=texture(RU,t); rr=q.r*(1.-pu); he=q.g*(1.-pu); vec3 c0=b0.a>.003?p22(min(b0.rgb/b0.a,vec3(1.))):vec3(0.); gap=mix((1.-smoothstep(.006,.040,dot(c0,vec3(.3,.5,.2))))*1.1+.10,1.,rr); b=mix(b0,b,rr); } vec3 c=b.a>.003?p22(min(b.rgb/b.a,vec3(1.))):vec3(0.);
 vec3 wall=c/(max(c.r,max(c.g,c.b))+.015); c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.5,.2))),c,1.36))*mix(vec3(.74,.78,1.12),vec3(1.20,1.0,1.02),al);
 vec3 a=p22(texture(LA,t).rgb), m=max(texture(MK,t).rgb*2.,vec3(full)); vec3 tint=mix(vec3(1.),wall*1.35,.42*smoothstep(1.,.25,max(a.r,a.g)));
 float tw=.72+.56*sin(time*2.6+h1(floor(t*vec2(210.,88.)))*6.283);
 lit=(a.r*m.r*gap*vec3(1.95,1.02,.34)+a.g*m.g*rr*vec3(1.5,.98,.50))*tint+a.b*m.b*rr*mix(vec3(.45,1.15,.40),vec3(1.5,1.35,.62),smoothstep(.25,.7,a.b))*mix(1.,tw,smoothstep(.25,.7,a.b));
 vec3 lb=p22(texture(LB,t).rgb); vec2 wq=(t-WH.xy)/WH.zw; float wr=length(wq); float iw=1.-smoothstep(1.13,1.24,wr); vec2 cq=(t-CK.xy)/CK.zw; float ck=1.-smoothstep(1.,1.5,length(cq)); float an=atan(wq.y,wq.x); float ch=.55+1.15*pow(.5+.5*sin(an*4.-time*2.4+wr*3.),3.);
 lit+=vec3(2.2,1.3,.5)*he*b.a+lb*1.35*rr*(iw*wheel*ch+ck*clock*.66+(1.-iw)*(1.-ck)*m.g*mix(tw,1.,(1.-smoothstep(.040,.050,abs(t.x-CK.x)))*step(CK.y,t.y)));
 if(dawn>.001){ c=mix(c,c*vec3(2.35,1.80,1.45)+vec3(.060,.030,.034),dawn); lit*=1.-.72*dawn; }
 if(grey>.001) c=mix(c,vec3(dot(c,vec3(.34,.46,.20)))*vec3(1.55,1.62,1.85)*.72+c*.62+vec3(.016,.018,.024),grey);
 if(kal>.001) lit=mix(lit,dot(lit,vec3(.42))*(.5+.5*cos(6.283*(vec3(0.,.33,.67)+t.x*3.1+t.y*1.7-time*.22)))*2.7,kal);
 if(snow>.001){ float k=0.; for(int i=1;i<5;i++) k+=(1.-house(t-vec2(0.,.0065*float(i))).a)*.25; k=pow(k,1.6)*b.a*.62*(.7+.3*h1(floor(w/4.)));
  float l0=dot(b.rgb,vec3(.35,.5,.15)), l1=dot(house(t-vec2(0.,.0045)).rgb,vec3(.35,.5,.15)), l2=dot(house(t-vec2(0.,.011)).rgb,vec3(.35,.5,.15)); k=max(k,.85*b.a*smoothstep(.05,.22,max(l0-l1,l0-l2))); c=mix(c,vec3(.66,.70,.98),k*snow); }
 return vec4(c*.92*b.a,b.a); }
float flake(vec2 w,float s,float v){ vec2 p=w/s; p.y-=time*v; p.x+=sin(time*.5+p.y*.8)*.4; vec2 i=floor(p),f=fract(p)-.5-(vec2(h1(i),h1(i+9.))-.5)*.7; return smoothstep(.11,.03,length(f))*step(.42,h1(i+3.)); }
vec3 scene(vec2 w){ vec3 l; vec4 t=town(w,l); vec3 c=t.a<.996?sky(w):vec3(0.); return c*(1.-t.a)+t.rgb+l*(1.12+.30*win); }
void main(){ vec2 w=vec2((uv.x-.5)*V.x,(1.-uv.y)*V.y); vec3 c;
 if(w.y<wy) c=scene(w); else { float d=(w.y-wy)*(V.y>1500.?.40:1.), Z=260./(d+190.), k=1.-exp(-d/210.);
  float n=fbm(vec2(w.x*Z*.00042+time*.0050,Z*1.9+time*.016)), n2=fbm(vec2(w.x*Z*.0011-time*.0070,Z*4.3+time*.026)); float n3=fbm(vec2(w.x*Z*.0040+time*.011,Z*17.+time*.05)); float s=(n-.47)*1.1+(n2-.47)*.9+(n3-.47)*.75;
  float yy=wy-1.-d*.74-s*(10.+150.*k); yy=min(yy,wy-1.); float xx=w.x+(n2-.47)*(8.+52.*k);
  vec3 r=scene(vec2(xx,yy))*.46+scene(vec2(xx+3.*k,min(wy-1.,yy-10.-34.*k)))*.31+scene(vec2(xx-3.*k,min(wy-1.,yy+8.+22.*k)))*.23;
  vec3 deep=mix(vec3(.034,.030,.150),vec3(.012,.011,.066),smoothstep(0.,640.,d)); c=mix(r*vec3(.66,.66,.88),deep,.18+.60*smoothstep(0.,700.,d)); c+=max(c-.35,vec3(0.))*.6*smoothstep(.02,.22,s);
  c+=mix(vec3(.30,.26,.62),vec3(.85,.55,.42),al*.6)*smoothstep(.13,.34,s)*.16*(1.-.55*k); c*=1.-.30*smoothstep(-.05,-.30,s);
  float mp=(w.x-MO.x*.96)/(46.+d*.20); c+=vec3(.95,.85,.80)*exp(-mp*mp)*smoothstep(.05,.24,(n3-.47)*1.7+(n2-.47)*.8)*.40*(1.-.72*smoothstep(60.,420.,d)); c*=.72+.28*smoothstep(0.,14.,d); c+=vec3(.42,.30,.62)*.10*exp(-d/46.); }
 if(grey>.001) c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.08,1.12,1.22)+vec3(.018,.020,.026),grey*.42);
 if(snow>.001) c+=vec3(.86,.90,1.05)*snow*(flake(w,44.,1.5)*.40+flake(w+31.,76.,1.25)*.62+flake(w+77.,132.,1.05)*.85);
 if(rain>.001){ float s=0.; for(int i=0;i<2;i++){ float z=float(i); vec2 p=vec2((w.x+w.y*.10)/(19.+z*13.),(w.y/(230.+z*120.))-time*(3.6-z*.8)); vec2 id=floor(vec2(p.x,p.y+h1(vec2(floor(p.x),z))*7.)); vec2 f=vec2(fract(p.x)-.5,fract(p.y+h1(vec2(floor(p.x),z))*7.)); s+=smoothstep(.09,.0,abs(f.x))*smoothstep(0.,.5,f.y)*smoothstep(.62,.5,f.y)*step(.55,h1(id+z*5.))*(.5+.3*z); } c+=vec3(.42,.50,.66)*s*rain; }
 vec2 q=abs(w-BD.xy)-BD.zw; float bd=length(max(q,0.)); c*=1.-.50*exp(-bd/90.); c=mix(vec3(dot(c,vec3(.33))),c,mix(.50,1.,dim))*mix(vec3(.030,.044,.105),vec3(1.),dim);
 o=vec4(c,1.); }`;
// líška: jeden obrázok sa plynulo ohýba (hlava, chvost, uši, dych), aby medzi pózami nikdy nestála
const FS_FOX = HEAD + LIGHTS + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform sampler2D T; uniform vec4 HD,TL; uniform vec2 PX,EY; uniform float SC;
vec3 scarf(vec3 b,vec2 p,float lim){ float m=step(lim,p.y)*clamp((min(b.g,b.b)-b.r*1.55-.004)*14.,0.,1.); if(m<=0.) return b; float l=dot(b,vec3(.15,.50,.35))/.27,tail=step(.625,p.y)*step(p.x,.43); float u=mix(p.x*1.05+p.y*.30,p.y*1.18,tail); vec3 c;
 if(SC<1.5) c=mix(vec3(.72,.030,.060),vec3(.95,.80,.62),smoothstep(.62,.70,abs(fract(u*9.)*2.-1.)));
 else if(SC<2.5) c=mix(vec3(.86,.80,.68),mix(vec3(.80,.06,.08),vec3(.05,.12,.55),step(.5,fract(u*4.5))),smoothstep(.02,-.02,abs(fract(u*9.)-.5)-.24));
 else if(SC<3.5) c=mix(vec3(.020,.045,.30),vec3(.90,.88,.84),smoothstep(.30,.24,abs(fract(u*11.)-.5)));
 else if(SC<4.5) c=vec3(1.05,.56,.06)*(1.+.55*pow(.5+.5*sin(u*120.),3.));
 else if(SC<5.5){ vec2 g=vec2(p.x*15.,p.y*17.8); g.x+=.5*mod(floor(g.y),2.); vec2 e=fract(g)-.5; float h=fract(sin(dot(floor(g),vec2(12.99,78.23)))*437.5); vec3 k=h<.33?vec3(1.,.25,.35):h<.66?vec3(1.,.72,.10):vec3(.15,.75,.95); c=mix(vec3(.92,.86,.80),k,smoothstep(.33,.26,length(e))); }
 else { vec2 g=vec2(p.x*22.,p.y*26.); float h=fract(sin(dot(floor(g),vec2(12.99,78.23)))*437.5); vec2 e=fract(g)-.5; c=vec3(.055,.030,.20)+vec3(1.5,1.35,.95)*step(.74,h)*smoothstep(.30,.10,length(e)); }
 return mix(b,c*l,m); }
void main(){ vec2 p=vq*.5+.5; float ix=vp.z,lim=.535; if(ix>99.){ ix-=100.; lim=.455; } const float A=734./620.; float g=exp(-pow((p.y-.74)/.13,2.)); p.x=.47+(p.x-.47)*(1.-HD.w*g*step(p.x,.70));
 float wt=smoothstep(.62,.82,p.x)*smoothstep(.93,.44,p.y); wt*=wt*(3.-2.*wt); p.x-=TL.x*wt; p.y-=TL.y*wt+TL.x*wt*(p.x-.72)*1.2;
 float wh=smoothstep(.645,.535,p.y)*(1.-smoothstep(.700,.745,p.x)*smoothstep(.36,.42,p.y)); vec2 c=vec2(.46,.585),d=(p-c)*vec2(1.,A); float a=-HD.z*wh,s=sin(a),k=cos(a); d=vec2(d.x*k-d.y*s,d.x*s+d.y*k)/vec2(1.,A); p=c+d-HD.xy*wh;
 float e=smoothstep(.30,.12,p.y); p.x-=TL.z*e*step(p.x,.46)+TL.w*e*step(.46,p.x);
 if(p.x<.004||p.y<.004||p.x>.996||p.y>.996) discard; vec2 u=(vec2(mod(ix,4.),floor(ix/4.))+p)/vec2(4.,3.); vec4 t=texture(T,u); if(t.a<.004) discard; vec3 b=pow(min(t.rgb/t.a,1.),vec3(2.2)); if(SC>.5) b=scarf(b,p,lim); vec3 q=b*vc.rgb+vp.x;
 for(int i=0;i<NL;i++){ float l=length(LP[i].xy-vw)/LP[i].z; q+=(b+.02)*LC[i]*vp.y/(1.+l*l*7.); }
 float ed=t.a-texture(T,u+PX).a; q+=max(0.,ed)*vec3(1.1,.62,.42)*vp.w; float al=t.a*vc.a;
 if(EY.x>0.){ vec2 e1=(p-vec2(.372,.4155))/vec2(.069,.0600*max(EY.y,.02)),e2=(p-vec2(.560,.4155))/vec2(.069,.0600*max(EY.y,.02)); e1.y-=.12; e2.y-=.12; float em=max(1.-smoothstep(.86,1.02,length(e1)),1.-smoothstep(.86,1.02,length(e2)))*step(.03,EY.y); q=mix(q,b*b*2.2*em+b*.35*em,EY.x); al*=mix(1.,em,EY.x); }
 o=vec4(q*al,al); }`;
// Ticho: studená hmla na políčkach dosky, 9x9 maska (okraj prázdny)
const FS_FOG = HEAD + NOISE + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform sampler2D T; uniform float time;
void main(){ vec2 p=vuv*9.; float n1=fbm(p*.055+vec2(time*.006,time*.003)),n2=fbm(p*.11+vec2(-time*.010,.4)); vec2 w=(vec2(n1,n2)-.47)*1.1; float d=texture(T,vuv+w/9.).r; d=smoothstep(.26,.74,d+(n2-.47)*.55); /* vlastné políčko: čo je v hmle, má celé sivý závoj, čo je čisté, je naozaj čisté */ float own=texelFetch(T,ivec2(clamp(p,0.,8.99)),0).r; vec2 ce=abs(fract(p)-.5); float sq=smoothstep(.52,.36,length(max(ce-.24,0.))+.24); d=max(d*mix(.22,1.,smoothstep(.02,.5,own)),own*sq*.96); if(d<.01) discard;
 float wisp=1.-smoothstep(0.,.075,abs(n1-.49)); float top=smoothstep(.45,.65,n2); vec3 c=mix(vec3(.018,.010,.060),vec3(.085,.055,.20),top); c+=vec3(.42,.30,.80)*wisp*wisp*.55; c+=vec3(.050,.042,.105)*own*sq; float edge=d*(1.-d)*4.; c+=vec3(.22,.12,.50)*edge*.55; float a=d*(.70+.12*top-.10*wisp); o=vec4(c*a,a); }`;
// príliv: priesvitná voda cez spodné rady, prúdi doprava
const FS_SEA = HEAD + NOISE + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform float time,push;
void main(){ float x=vw.x,y=(vq.y*.5+.5)*592.-24.; float s=sin(x*.013-time*1.6)*7.+sin(x*.029-time*2.7+1.)*4.+push*10.*sin(x*.02-time*6.); float d=y-s; float a=smoothstep(-2.,2.,d); if(a<=0.) discard; float t=time*.05+push*.05; vec2 q=vec2(x*.0016-t,y*.0021);
 float n=fbm(q*1.1+.1*vec2(fbm(q*.7+time*.01),fbm(q*.8+.5))*2.),n2=fbm(q*1.7+vec2(-time*.015,.3)); float ca=pow(1.-smoothstep(0.,.09,abs(n-.48)),2.)*(1.-smoothstep(0.,.35,abs(n2-.5))); float dp=clamp(d/560.,0.,1.);
 vec3 c=mix(vec3(.05,.50,.72),vec3(.02,.14,.46),dp); float al=mix(.11,.21,dp); vec3 add=vec3(.35,.85,1.)*ca*(.20-.10*dp)*(1.+1.5*push); float foam=exp(-abs(d-3.)/4.5)+.35*exp(-abs(d-15.-5.*sin(x*.05+time*2.))/5.); add+=vec3(.75,.95,1.05)*foam*.95; float ex=smoothstep(1.,.985,abs(vq.x))*smoothstep(1.,.985,vq.y); o=vec4((c*al+add)*a*ex,al*a*ex); }`;
// odliv: piesok na políčkach (maska ako pri hmle), wet = mokré dno pod ním
const FS_SAND = HEAD + NOISE + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform sampler2D T; uniform float time,wet;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ vec2 p=vuv*9.; float ex=smoothstep(1.,.988,max(abs(vq.x),abs(vq.y)));
 if(wet>.5){ vec2 q=p*.32; float n=fbm(q+vec2(time*.012,.2)+.25*vec2(fbm(q*1.6+time*.01),fbm(q*1.4+.5))); float ca=1.-smoothstep(0.,.16,abs(n-.48)); ca*=ca*ca; vec3 c=mix(vec3(.028,.060,.150),vec3(.045,.150,.235),smoothstep(.3,.7,n))+vec3(.10,.40,.50)*ca*.34; o=vec4(c*.86*ex,.86*ex); return; }
 float n1=fbm(p*.37),n2=fbm(p*1.1+3.7); vec2 w=(vec2(n1,n2)-.47)*.55; float d=texture(T,vuv+w/9.).r+(n2-.47)*.16; float a=smoothstep(.46,.54,d);
 float sh=smoothstep(.20,.52,texture(T,vuv+w/9.-vec2(.0045,.0100)).r+(n2-.47)*.16); if(a<.004&&sh<.004) discard;
 float rp=sin(p.y*7.2+n1*11.+sin(p.x*1.3+n2*3.)*1.1); float gr=h2(floor(vw*.52)); float gr2=h2(floor(vw*.23)+7.); vec3 c=mix(vec3(.400,.205,.115),vec3(.720,.435,.200),smoothstep(.25,.75,n1+.18*rp*.5)); c+=vec3(.120,.080,.045)*rp*.42; c*=.86+.20*gr+.10*gr2; c+=vec3(1.1,.9,.6)*step(.9955,gr)*(.35+.65*sin(time*2.+gr2*40.));
 float hi=texture(T,vuv+w/9.).g+(n1-.47)*.3; float du=smoothstep(.44,.60,hi); c*=1.-.42*smoothstep(.16,.46,texture(T,vuv+w/9.-vec2(.004,.010)).g+(n1-.47)*.3)*(1.-du); c=mix(c,c*1.18+vec3(.17,.12,.055)+vec3(.16,.12,.07)*smoothstep(.44,.52,hi)*(1.-smoothstep(.52,.72,hi)),du); float rim=smoothstep(.54,.62,d)*(1.-smoothstep(.62,.80,d)); c+=vec3(.30,.21,.12)*rim*.55; c*=mix(.42,1.,smoothstep(.50,.66,d)); c=mix(c,c*vec3(.90,.80,.95),.30);
 float s=sh*(1.-a)*.55; o=vec4(c*a,a+s)*ex; }`;
// ukazovateľ svetiel mesta: tekuté svetlo v sklenenej rúrke
const FS_BAR = HEAD + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform float time,fill,hit; uniform vec2 SZ;
float cap(vec2 p,float hx,float r){ p.x=abs(p.x)-hx; return length(vec2(max(p.x,0.),p.y))-r; }
void main(){ vec2 p=vq*SZ; float r=SZ.y-6.; float d=cap(p,SZ.x-SZ.y,r); float a=1.-smoothstep(-1.,1.,d); vec3 c=mix(vec3(.016,.006,.075),vec3(.05,.026,.17),vq.y*.5+.5); c+=vec3(.25,.2,.6)*smoothstep(-5.,-1.,d)*.35;
 float x0=-SZ.x+SZ.y, L=(SZ.x-SZ.y)*2.*fill; float ri=r-4.; float dl=length(vec2(max(abs(p.x-(x0+L*.5))-L*.5,0.),p.y))-ri; float w=sin(p.y*.35+time*5.)*1.6; float m=(1.-smoothstep(-1.,1.,dl+w*step(0.,p.x-x0-L)))*step(.004,fill);
 float v=p.y/ri; vec3 g=mix(vec3(2.1,1.45,.50),vec3(1.35,.42,.06),smoothstep(-.7,.9,v)); g+=vec3(.9,.7,.35)*pow(.5+.5*sin(p.x*.075-time*3.2+sin(p.y*.2)*1.3),6.)*.6; g+=vec3(1.6,1.2,.6)*exp(-abs(p.x-(x0+L+ri*.4))/14.)*(.35+hit*1.6); g=mix(g,vec3(2.2,2.1,1.7),smoothstep(-.34,-.52,v)*smoothstep(-.80,-.62,v)*.62);
 c=mix(c,g,m); c+=vec3(1.)*smoothstep(-.52,-.62,p.y/r)*smoothstep(-.86,-.74,p.y/r)*.10; o=vec4(c*a,a); }`;
const FS_DOWN = HEAD + `in vec2 uv; uniform sampler2D T; uniform vec2 px; uniform float pre;
void main(){ vec3 c=(texture(T,uv+px*vec2(-1,-1)).rgb+texture(T,uv+px*vec2(1,-1)).rgb+texture(T,uv+px*vec2(-1,1)).rgb+texture(T,uv+px*vec2(1,1)).rgb)*.25; if(pre>0.){ c=min(c,vec3(9.)); float m=max(c.r,max(c.g,c.b)); c*=smoothstep(.92,1.9,m)*.95+.030; } o=vec4(c,1.); }`;
const FS_UP = HEAD + `in vec2 uv; uniform sampler2D T; uniform vec2 px; uniform float k;
void main(){ vec3 c=texture(T,uv).rgb*4.; c+=(texture(T,uv+px*vec2(1,0)).rgb+texture(T,uv-px*vec2(1,0)).rgb+texture(T,uv+px*vec2(0,1)).rgb+texture(T,uv-px*vec2(0,1)).rgb)*2.; c+=texture(T,uv+px).rgb+texture(T,uv-px).rgb+texture(T,uv+px*vec2(1,-1)).rgb+texture(T,uv+px*vec2(-1,1)).rgb; o=vec4(c/16.*k,1.); }`;
const FS_OUT = HEAD + `in vec2 uv; uniform sampler2D T,BL; uniform vec2 V; uniform vec4 S[4]; uniform vec4 cam; uniform float bloom,ca,fade,time; uniform vec3 tint;
// jas stlačíme podľa najsilnejšieho kanála, takže výbuch ostane farebný a do bielej prejde len samotný stred
vec3 tone(vec3 x){ const float a=.60; float m=max(x.r,max(x.g,x.b))+1e-5; float t=m<a?m:a+(1.-a)*(1.-exp(-(m-a)/(1.-a)*.62)); vec3 c=x*(t/m); return mix(c,vec3(t),smoothstep(2.2,9.,m)*.75); }
void main(){ vec2 w=vec2((uv.x-.5)*V.x,(1.-uv.y)*V.y); vec2 c0=vec2(0.,V.y*.5); vec2 q=w-c0; float s=sin(cam.w),k=cos(cam.w); q=vec2(q.x*k-q.y*s,q.x*s+q.y*k)/cam.z; w=q+c0+cam.xy; vec2 off=vec2(0.); float ab=ca;
 for(int i=0;i<4;i++) if(S[i].w>0.){ vec2 d=w-S[i].xy; float l=length(d)+.01; float wd=70.+S[i].z*.16; float x=(l-S[i].z)/wd; float f=exp(-x*x)*S[i].w; off-=d/l*f*x*1.6; ab+=f*.045; }
 w+=off; vec2 u=vec2(w.x/V.x+.5,1.-w.y/V.y); vec2 dr=(u-.5)*ab*.02+off/V*vec2(.05,-.05); vec3 c=vec3(texture(T,u+dr).r,texture(T,u).g,texture(T,u-dr).b); c+=texture(BL,u).rgb*bloom;
 vec2 vg=(uv-.5)*vec2(1.0,1.0); c*=1.-.50*smoothstep(.36,.80,length(vg)); c=c*tint; c=tone(c); c=pow(max(c,0.),vec3(1./2.2)); c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; o=vec4(c*fade,1.); }`;

class Renderer {
  constructor(cv) {
    const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    this.cv = cv; this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); gl.getExtension('OES_texture_float_linear');
    this.P = { sprite: this.prog(VS, FS_SPRITE), marble: this.prog(VS_MARBLE, FS_MARBLE), orb: this.prog(VS, FS_ORB), letter: this.prog(VS, FS_LET), bg: this.prog(FULL, FS_BG), fox: this.prog(VS, FS_FOX), bar: this.prog(VS, FS_BAR), fog: this.prog(VS, FS_FOG), sea: this.prog(VS, FS_SEA), sand: this.prog(VS, FS_SAND), down: this.prog(FULL, FS_DOWN), up: this.prog(FULL, FS_UP), out: this.prog(FULL, FS_OUT) };
    this.N = 17; this.max = 4096; this.data = new Float32Array(this.N * this.max); this.n = 0;
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.vaoF = gl.createVertexArray(); gl.bindVertexArray(this.vaoF); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    let off = 0; [2, 2, 1, 4, 4, 4].forEach((s, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, s, gl.FLOAT, false, this.N * 4, off * 4); gl.vertexAttribDivisor(i + 1, 1); off += s; });
    this.lp = new Float32Array(32); this.lc = new Float32Array(24); this.nl = 0; this.cur = null; this.tex = null;
    this.noise = this.makeNoise();
  }
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  texture(src, o = {}) {
    const gl = this.gl, t = o.into || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !o.raw); if (o.raw) gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (o.mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.mirror ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    t.w = src.width; t.h = src.height; return t;
  }
  makeNoise() {
    const S = 256, d = new Uint8Array(S * S * 4), gl = this.gl; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let ch = 0; ch < 4; ch++) { const G = 8, g = Float32Array.from({ length: G * G }, rnd); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const fx = x / S * G, fy = y / S * G, ix = fx | 0, iy = fy | 0, a = fx - ix, b = fy - iy, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10), q = (i, j) => g[(j % G) * G + i % G]; d[(y * S + x) * 4 + ch] = 255 * ((q(ix, iy) * (1 - u) + q(ix + 1, iy) * u) * (1 - v) + (q(ix, iy + 1) * (1 - u) + q(ix + 1, iy + 1) * u) * v); } }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); return t;
  }
  resize(w, h) {
    const gl = this.gl; this.cv.width = w; this.cv.height = h; for (const f of this.fb || []) { gl.deleteFramebuffer(f.f); gl.deleteTexture(f.t); }
    this.fb = []; const mk = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (this.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); this.fb.push({ f, t, w, h }); };
    mk(w, h); for (let i = 0; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); mk(w, h); }
  }
  bind(i) { const gl = this.gl, f = i < 0 ? { f: null, w: this.cv.width, h: this.cv.height } : this.fb[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.viewport(0, 0, f.w, f.h); }
  use(name) { const gl = this.gl, P = this.P[name]; gl.useProgram(P.p); return P.u; }
  tx(unit, t, loc) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (loc) gl.uniform1i(loc, unit); }
  begin(W, H) { this.W = W; this.H = H; this.bind(0); this.cur = null; this.tex = null; this.n = 0; this.oy = 0; const gl = this.gl; gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
  background(u) {
    const gl = this.gl, U = this.use('bg'); gl.disable(gl.BLEND); gl.bindVertexArray(this.vaoF); gl.uniform2f(U.V, this.W, this.H); for (const k of ['time', 'wy', 'win', 'al', 'full', 'wheel', 'clock', 'dim', 'dawn', 'snow', 'kal', 'grey', 'rain', 'ru', 'pu']) gl.uniform1f(U[k], u[k] || 0); for (const k of ['R', 'BD', 'WH', 'CK']) gl.uniform4fv(U[k], u[k]); gl.uniform3fv(U.GP, u.GP); gl.uniform2fv(U.MO, u.MO);
    this.tx(0, u.base, U.B); this.tx(1, u.la, U.LA); this.tx(2, u.lb, U.LB); this.tx(3, u.mask, U.MK); this.tx(4, u.ruin || u.base, U.RU); this.tx(5, u.fixm || u.mask, U.RM); this.tx(7, this.noise, U.N); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  mode(name, tex, set) { if (this.cur !== name || this.tex !== tex || set) { this.flush(); this.cur = name; this.tex = tex; this.set = set; } }
  // x,y,polovičné rozmery,rotácia, uv, farba, parametre
  quad(x, y, hw, hh, rot, u0, v0, u1, v1, r, g, b, a, p0 = 0, p1 = 0, p2 = 0, p3 = 0) {
    if (this.ga !== undefined) a *= this.ga; /* celá vrstva slabšia: pohľad na prvú noc (before.js) */ if (this.n >= this.max) this.flush(true); const d = this.data; let i = this.n++ * 17; d[i++] = x; d[i++] = y + this.oy; d[i++] = hw; d[i++] = hh; d[i++] = rot; d[i++] = u0; d[i++] = v0; d[i++] = u1; d[i++] = v1; d[i++] = r; d[i++] = g; d[i++] = b; d[i++] = a; d[i++] = p0; d[i++] = p1; d[i++] = p2; d[i] = p3;
  }
  flush() {
    if (!this.n) return; const gl = this.gl, U = this.use(this.cur); gl.uniform2f(U.V, this.W, this.H);
    if (U.LP) { gl.uniform4fv(U.LP, this.lp); gl.uniform3fv(U.LC, this.lc); gl.uniform1i(U.NL, this.nl); } if (U.T) this.tx(0, this.tex, U.T); if (U.N) this.tx(7, this.noise, U.N); if (this.set) this.set(gl, U);
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, this.n * 17)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); this.n = 0;
  }
  finish(o) {
    this.flush(); const gl = this.gl, F = this.fb; gl.disable(gl.BLEND); gl.bindVertexArray(this.vaoF); let U = this.use('down');
    for (let i = 1; i < F.length; i++) { this.bind(i); this.tx(0, F[i - 1].t, U.T); gl.uniform2f(U.px, .5 / F[i - 1].w, .5 / F[i - 1].h); gl.uniform1f(U.pre, i === 1 ? 1 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    U = this.use('up'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = F.length - 1; i > 1; i--) { this.bind(i - 1); this.tx(0, F[i].t, U.T); gl.uniform2f(U.px, 1 / F[i].w, 1 / F[i].h); gl.uniform1f(U.k, .82); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.disable(gl.BLEND); this.bind(-1); U = this.use('out'); this.tx(0, F[0].t, U.T); this.tx(1, F[1].t, U.BL); gl.uniform2f(U.V, this.W, this.H); gl.uniform4fv(U.S, o.shocks); gl.uniform4fv(U.cam, o.cam); gl.uniform1f(U.bloom, o.bloom); gl.uniform1f(U.ca, o.ca); gl.uniform1f(U.fade, o.fade); gl.uniform1f(U.time, o.time % 10); gl.uniform3fv(U.tint, o.tint); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
