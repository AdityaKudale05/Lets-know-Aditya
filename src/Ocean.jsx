import { useEffect, useRef } from "react";

// A lighthouse at sea, drawn live on the graphics card. Scrolling turns dusk into night.
const vertex = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const fragment = `
precision highp float;
uniform vec2 r; uniform float t, s;
float p;
const float H = -.23;
float hash(vec2 q){ vec3 v=fract(q.xyx*.1031); v+=dot(v,v.yzx+33.33); return fract((v.x+v.y)*v.z); }
float noise(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 q){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*noise(q); q=q*2.03+7.1; a*=.5; } return s; }
vec3 sky(vec2 u){
  float y=clamp((u.y-H)/.75,0.,1.);
  vec3 dusk=mix(vec3(1.,.47,.2),vec3(.62,.17,.33),smoothstep(0.,.3,y));
  dusk=mix(dusk,vec3(.13,.08,.28),smoothstep(.2,.6,y)); dusk=mix(dusk,vec3(.015,.018,.07),smoothstep(.5,1.,y));
  vec3 night=mix(vec3(.05,.13,.25),vec3(.012,.03,.09),smoothstep(0.,.35,y)); night=mix(night,vec3(.002,.004,.018),smoothstep(.3,1.,y));
  vec3 c=mix(dusk,night,p);
  c+=mix(vec3(1.,.55,.2),vec3(.05,.1,.18),p)*.55*exp(-length((u-vec2(0.,H))*vec2(1.,2.6))*4.);
  float cl=fbm(vec2(u.x*2.2+t*.01,u.y*13.+3.)); cl=smoothstep(.48,.85,cl)*smoothstep(0.,.12,y)*smoothstep(.75,.2,y);
  c=mix(c,mix(vec3(1.,.42,.3),vec3(.07,.12,.22),p),cl*.5);
  vec2 g=u*85., id=floor(g); float s=hash(id);
  float star=smoothstep(.975,1.,s)*smoothstep(.22,0.,length(fract(g)-.5))*(.6+.4*sin(t*1.5+s*400.));
  return c+star*smoothstep(.25,.7,y+p*.4)*mix(.5,1.1,p);
}
vec3 scene(vec2 u){
  vec3 c=sky(u);
  float base=H+.035; vec2 q=u-vec2(0.,base); vec2 lamp=vec2(0.,base+.268);
  vec2 d=u-lamp; float ang=t*.42+.35, cs=cos(ang), sn=sin(ang);
  vec3 warm=vec3(1.,.83,.52);
  for(int i=0;i<2;i++){
    float k=i==0?1.:-1.; float al=d.x*k*sign(cs), w=.007+max(al,0.)*.085, off=d.y-al*.05*sn*k;
    float b=smoothstep(0.,.02,al)*exp(-off*off/(w*w))*exp(-al*1.5)*smoothstep(0.,.45,abs(cs));
    c+=warm*b*mix(.42,.75,p);
  }
  float glow=length(d); c+=warm*(.012/(glow+.02))*mix(.45,.8,p);
  c+=warm*pow(max(sn,0.),24.)*exp(-glow*7.)*.9;
  float y=q.y, hw=mix(.042,.026,clamp(y/.22,0.,1.)), e=1.5/r.y;
  float nx=q.x/hw, body=smoothstep(e,-e,abs(q.x)-hw)*step(0.,y)*step(y,.225);
  float lit=.14+.7*pow(clamp(.62-nx*.55,0.,1.),1.7)+.28*pow(abs(nx),7.);
  vec3 wall=mix(vec3(1.,.83,.74),vec3(.42,.55,.8),p)*lit;
  float band=step(.075,y)*step(y,.125); wall=mix(wall,vec3(.78,.12,.09)*lit*mix(1.15,.7,p),band);
  float win=step(abs(q.x-.004),.0045)*(step(abs(y-.05),.008)+step(abs(y-.155),.008)); wall=mix(wall,vec3(1.,.72,.3),win);
  c=mix(c,wall,body);
  float gal=step(abs(q.x),.037)*step(abs(y-.229),.0055); c=mix(c,vec3(.05,.04,.07)+.12*max(-q.x*20.,0.),gal);
  float rail=step(abs(q.x),.036)*step(.234,y)*step(y,.248)*max(step(.8,fract(q.x*150.)),step(.246,y)); c=mix(c,vec3(.05,.04,.07),rail);
  float glass=step(abs(q.x),.019)*step(.234,y)*step(y,.288);
  c=mix(c,mix(warm*1.25,vec3(.1,.07,.08),step(.86,fract(q.x*79.+.5))),glass);
  float dy=(y-.288)/.026; float dome=step(0.,dy)*step(dy,1.)*smoothstep(e,-e,abs(q.x)-.024*sqrt(max(1.-dy*dy,0.)));
  c=mix(c,vec3(.72,.11,.08)*(.3+.9*clamp(.55-q.x*22.,0.,1.))*mix(1.,.65,p),dome);
  c=mix(c,vec3(.06,.05,.08),step(abs(q.x),.0013)*step(.31,y)*step(y,.345));
  float rock=H+.05*smoothstep(.27,.04,abs(u.x))+.035*(fbm(vec2(u.x*17.,2.))-.45)*smoothstep(.3,.1,abs(u.x))-.004;
  float rm=smoothstep(e,-e,u.y-rock)*smoothstep(.3,.27,abs(u.x));
  float rn=fbm(u*vec2(38.,60.)); vec3 rc=mix(vec3(.2,.07,.08),vec3(.025,.04,.08),p)*(.25+1.3*rn*smoothstep(-.03,.03,u.y-rock+.03));
  return mix(c,rc,rm);
}
void main(){
  p=smoothstep(0.,.6,s);
  vec2 u=(gl_FragCoord.xy-.5*r)/r.y; float z=mix(1.42,1.14,smoothstep(0.,1.,s)); u=(u+vec2(0.,.3))*z-vec2(0.,.3);
  vec3 c;
  if(u.y>H) c=scene(u);
  else {
    float d=H-u.y, depth=.09/(d+.004); vec2 w=vec2(u.x*depth*9.,depth*16.);
    float n=fbm(w*vec2(.8,1.6)+vec2(t*.12,t*.55))-.47, n2=noise(w*vec2(3.,7.)+vec2(-t*.4,t*1.3))-.5;
    float amp=.02+d*.32; vec2 m=vec2(u.x+(n*.55+n2*.3)*amp,H+d*.95+(n+n2*.5)*amp*1.5+.002);
    m.y=max(m.y,H+.001);
    c=scene(m)*mix(.78,.38,smoothstep(0.,.3,d)); c+=vec3(.01,.02,.045)*(1.-p*.4);
    c+=mix(vec3(1.,.6,.35),vec3(.5,.62,.85),p)*pow(max(n2+n*.6,0.),4.)*3.*exp(-abs(u.x)*3.5);
  }
  c*=1.-.35*dot(u,u); c=c/(1.+c*.22); c=pow(max(c,0.),vec3(.9)); c+=(hash(gl_FragCoord.xy)-.5)/200.;
  gl_FragColor=vec4(c,1.);
}`;

export default function Ocean({ progress }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) return; // The sunset gradient behind the canvas stays visible.
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Ocean scene:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const [r, t, p] = ["r", "t", "s"].map((n) => gl.getUniformLocation(program, n));

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scale = Math.min(devicePixelRatio, 1.5);
    let frame = 0, last = 0, slow = 0;
    const draw = (now) => {
      gl.uniform2f(r, canvas.width, canvas.height);
      gl.uniform1f(t, still ? 0 : now / 1000);
      gl.uniform1f(p, still ? 0 : progress.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
    };
    const loop = (now) => {
      // Lower the resolution on slower devices so scrolling stays smooth.
      slow = now - last > 26 ? slow + 1 : Math.max(0, slow - 1);
      last = now;
      if (slow > 25 && scale > 0.6) {
        scale *= 0.75;
        slow = 0;
        size();
      } else draw(now);
      frame = requestAnimationFrame(loop);
    };
    const resize = new ResizeObserver(size);
    resize.observe(canvas);
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
    });
    visible.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visible.disconnect();
    };
  }, [progress]);
  return <canvas ref={ref} aria-hidden="true" />;
}
