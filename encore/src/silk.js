import * as T from "three";
// Weave coordinates are carried by the folds. No screen-aligned title layer.
export function embroider(phone) {
  const cloth = document.createElement("canvas");
  cloth.width = 2048;
  cloth.height = 1280;
  const c = cloth.getContext("2d");
  c.fillStyle = "#000";
  c.fillRect(0, 0, 2048, 1280);
  c.fillStyle = "#fff";
  c.strokeStyle = "#fff";
  c.translate(1024, 640);
  if (phone) c.scale(0.54, 0.81);
  function type(text, font, y, spacing) {
    c.font = font;
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.letterSpacing = spacing + "px";
    c.lineWidth = text === "ENCORE" ? 3.4 : 1.25;
    c.strokeText(text, spacing * 0.5, y);
    c.fillText(text, spacing * 0.5, y);
  }
  type("ENCORE", "500 317px Stage", 8, 0);
  type("M D   F A I Z A N", "700 31px House", -218, 5);
  type("Full Stack Developer", "italic 51px Stage", 211, 2);
  function stroke(points, weight = 2) {
    c.lineWidth = weight;
    c.beginPath();
    for (let [x, y] of points) c.lineTo(x, y);
    c.stroke();
  }
  for (let s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    for (let y of [-217, 208]) {
      stroke(
        [
          [300, y],
          [623, y],
        ],
        2,
      );
      stroke(
        [
          [313, y],
          [339, y - 6],
          [610, y],
          [339, y + 6],
          [313, y],
        ],
        1.7,
      );
      for (let x of [286, 635]) {
        c.beginPath();
        c.moveTo(x - 9, y);
        c.lineTo(x, y - 6);
        c.lineTo(x + 9, y);
        c.lineTo(x, y + 6);
        c.fill();
      }
    }
    for (let i = 0; i < 9; i++) {
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, -344, 16, 55, i * 0.208, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }
  let tex = new T.CanvasTexture(cloth);
  tex.anisotropy = 4;
  return tex;
}
export const shared = `
uniform float t,p,pull,openStage,velocity,exposure;
uniform vec2 mouse;
uniform sampler2D stitch,patina;
varying vec3 world,norm,kind;
varying vec2 uv0;
float sat(float a){return clamp(a,0.,1.);}
float sq(float x){return x*x;}
float hot(vec2 v){return exp(-dot(v,v));}
float grain(vec2 v){return texture2D(patina,v).r;}
float hash(vec2 z){return fract(52.982*fract(dot(z,vec2(.06711056,.00583715))));}
vec3 honey=vec3(1.,.526,.194);
vec3 fog(vec3 c){
 float d=length(world-cameraPosition);
 float k=1.-exp(-.014*d);
 return mix(c,vec3(.18,.069,.038),k*k);
}
`;
export const fabric =
  shared +
  `
uniform float side,style;
void main(){
 uv0=uv;
 float a=uv.x;
 float y=uv.y;
 float swell=sin(t*1.51+a*5.-y*3.4);
 vec3 x=position;
 if(style<.5){
 float tied=.41+.59*sin(y*2.24+.78);
 float ease=pow(openStage,1.+.38*y);
 float q=ease*tied;
 float pullX=.95*pull*sin(3.14159*y);
 float offset=mix(-.013,9.29*a,1.-q*.92)+q*9.57;
 x.x=side*(offset+pullX*(1.-a));
 x.y=10.95*y-.03+(.23+.59*a)*q+.082*sin(a*29.)*(1.-y);
 float cycle=77.*a+.63*sin(18.*a+1.7*y)+.48*sin(8.*y+4.*a+t*.69);
 x.z=.162*sin(cycle)+.064*sin(cycle*2.+.4)+.049*sin(cycle*3.2+y);
 float r=distance(vec2(side*a,y),vec2(mouse.x*1.53,.5-mouse.y*.75));
 x.z+=.28*exp(-r*6.)*sin(r*11.-t*1.38)+.084*swell*(1.-y)+q*.45*swell;
 x.z+=.43*pull*sin(r*13.-t*3.)*exp(-r*1.9);
 uv0=vec2(.5+side*a*.5,y);
 }else{
 // Radial cut swags over the head of the proscenium.
 float f=a*2.-1., arc=1.-f*f;
 float fold=sin(y*31.+acos(f)*1.3+3.*arc);
 x.y=10.83+y*1.54-arc*(1.72-.53*y)+fold*.056;
 x.z=.44+arc*.37+.113*fold+.052*swell;
 }
 world=(modelMatrix*vec4(x,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
export const silk =
  shared +
  `
uniform float side,style;
void main(){
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 vec3 v=normalize(cameraPosition-world);
 vec2 q=uv0;
 float y=q.y;
 vec3 key=normalize(vec3(-sign(world.x)*.54,.32,1.));
 float glint=pow(sat(dot(n,normalize(key+v))),9.);
 float nap=pow(1.-abs(dot(n,v)),2.);
 float depth=.43+.51*sat(n.z)+.14*glint;
 float weave=.75+.28*grain(q*vec2(6.,4.))+.13*hash(gl_FragCoord.xy);
 float shape=hot((world.xy-vec2(mouse.x*5.,4.8-mouse.y*3.))*vec2(.126,.155));
 float caustic=hot(vec2((abs(world.x)-5.7)*.351,(world.y-.3)*.36));
 float foot=exp(-world.y*.59)*(.17+.47*sq(sin(world.x*1.23)));
 float light=.16+.74*shape+.52*caustic+foot;
 float rim=pow(1.-abs(dot(n,v)),3.);
 vec3 c=vec3(.597,.014,.055)*(light*depth*weave);
 c+=vec3(.31,.041,.029)*glint*light+nap*vec3(.18,.031,.048);
 c*=.73+world.z*1.26;
 float border=1.-smoothstep(.0,.004,abs(y-.055)-.004);
 border+=1.-smoothstep(.001,.003,abs(y-.038));
 float edge=abs(q.x-.5);
 float brocade=step(.53,sin(q.x*670.+sin(q.y*219.))*cos(q.y*80.));
 float ink=0.;
 if(style<.5){
 ink=texture2D(stitch,q).r;
 border+=step(.441,edge)*(brocade*.51+step(.98,sin(q.x*975.)));
 border+=step(y,.085)*brocade*.62;
 border+=1.-smoothstep(.001,.0027,abs(edge-.002));
 c*=mix(1.,.6,smoothstep(7.,10.1,world.y));
 }else{
 border=max(1.-smoothstep(.0,.011,abs(y-.057)-.021),step(y,.17)*step(.28,sin(q.x*469.)));
 c*=.66;
 }
 vec3 gold=vec3(1.,.654,.25)*(.5+.41*glint+.51*abs(n.z))*(.71+weave*.33);
 c=mix(c,gold*sat(.39+light*.37),sat(border));
 vec3 thread=mix(vec3(.97,.59,.21),vec3(1.,.969,.817),sat(y+.32*abs(n.z)));
 c=mix(c,thread*(.91+.09*weave+.07*glint),ink);
 c+=honey*(.09+pull*.38)*exp(-abs(world.x)*1.7);
 gl_FragColor=vec4(fog(c),1.);
}`;
export function hang({ shader, attach, u }) {
  for (let side of [-1, 1]) {
    const m = shader(silk, fabric, {
      uniforms: { ...u, side: { value: side }, style: { value: 0 } },
    });
    let panel = attach(new T.PlaneGeometry(1, 1, 288, 64), m);
    panel.frustumCulled = false;
  }
  for (let i = -2; i <= 2; i++) {
    let m = shader(silk, fabric, {
      uniforms: { ...u, side: { value: 0 }, style: { value: 1 } },
    });
    let top = attach(new T.PlaneGeometry(4.23, 1, 108, 52), m);
    top.position.x = i * 3.99;
    top.frustumCulled = false;
  }
}
