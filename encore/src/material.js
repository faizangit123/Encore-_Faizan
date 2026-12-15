import * as T from "three";
import { shared } from "./silk";
export const vertex =
  shared +
  `
void main(){
 uv0=uv;
 mat4 tr=modelMatrix;
 kind=vec3(0.,.77,.64);
 #ifdef USE_INSTANCING
 tr*=instanceMatrix;
 #endif
 #ifdef USE_INSTANCING_COLOR
 kind=instanceColor;
 #endif
 world=(tr*vec4(position,1.)).xyz;
 mat3 m=mat3(tr);
 norm=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
export const lit =
  shared +
  `
void main(){
 vec3 v=normalize(cameraPosition-world),n=normalize(norm);
 float id=kind.x;
 vec3 a=abs(n);
 vec2 q=a.y>.68?world.xz:(a.z>.7?world.xy:world.zy);
 vec3 tex=texture2D(patina,q*.19).rgb;
 vec3 micro=texture2D(patina,q*1.24).rgb;
 n=normalize(n+.057*(micro-.5)+.044*(tex-.5));
 float noise=.63+.36*tex.x+.23*micro.r;
 float x=world.x,y=world.y,z=world.z;
 float side=abs(x);
 float chandelier=exp(-length((world-vec3(0.,9.4,16.7))*vec3(.12,.28,.13)));
 vec3 lamp=normalize(vec3(0.,9.7,16.7)-world);
 vec3 foot=normalize(vec3(0.,.3,.81)-world);
 vec3 key=normalize(vec3(0.,10.4,3.)-world);
 float primary=.26+.74*sat(dot(n,key));
 float nl=.17+.54*sat(dot(n,lamp))+.52*sat(dot(n,foot));
 float edge=pow(1.-abs(dot(n,v)),3.);
 float range=length(cameraPosition-world);
 float light=.31+.46*primary+.47*nl+chandelier*.7;
 float tier=cos((y-2.)*1.72);
 float accent=.61+.4*sq(sin(z*.94))+.18*tier;
 float top=.54+.46*smoothstep(-.16,.32,n.y);
 float footLight=exp(-.35*length(vec2(y,z-1.)));
 vec3 reflected=reflect(-v,n);
 float spec=pow(sat(dot(reflected,lamp)),27.)+pow(sat(dot(reflected,key)),18.);
 spec+=.41*pow(sat(1.-abs(reflected.y-.19)),7.);
 float patina=.81+.19*kind.y;
 float goldLight=(.32+.58*primary+.27*nl)*accent;
 vec3 gold=vec3(1.,.619,.279)*(.58*goldLight+.73*spec+.33*edge)*patina*noise;
 gold+=vec3(.74,.63,.44)*pow(sat(spec),3.);
 vec3 ebony=vec3(.121,.049,.034)*(light*noise)+honey*.087*spec;
 vec3 velvet=vec3(.47,.014,.047)*noise*patina*(.18+.47*nl+.31*primary)+vec3(.17,.026,.016)*(spec+.9*edge);
 vec3 col=ebony;
 if(id>.5)col=gold;
 if(id>1.5)col=velvet;
 if(id>2.5)col=vec3(1.5,1.03,.57)*(.92+.09*sin(t*2.+kind.z*17.));
 if(id>3.5){
 // Bronze frieze, milled from a repeating geometric pattern.
 vec2 coord=uv0;
 float curve=abs(sin(coord.x*18.8496));
 float ridge=abs(abs(coord.y-.5)-curve*.34);
 float ornament=1.-smoothstep(.038,.07,ridge);
 ornament=max(ornament,step(.4,abs(coord.y-.5)));
 ornament=max(ornament,step(.74,cos(coord.x*37.699))*step(abs(coord.y-.5),.113));
 col=mix(ebony, gold, ornament)+gold*.14;
 }
 if(id>4.5)col=vec3(.862,.718,.53)*noise*light*.64;
 if(id>5.5)col=vec3(.018,.025,.044)*light+vec3(.095,.12,.175)*spec;
 if(id>6.5)col=vec3(.73,.87,1.)*(.14+.88*spec+.66*edge);
 if(id<2.5||id>3.5)col*=mix(.39,1.,top)*(.71+.33*accent)+footLight*.34;
 if(z>2.&&y<1.66&&id<2.5){
 col*=.29+.55*smoothstep(.03,1.51,y+.37)+.14*abs(sin(z*2.78));
 }
 if(id<2.5&&z>1.)col+=spec*vec3(.083,.049,.056);
 gl_FragColor=vec4(fog(col),1.);
}`;
export function forge({ attach, shader }) {
  const mat = shader(lit, vertex, { side: T.FrontSide });
  const g = {
    cube: new T.BoxGeometry(),
    round: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    bead: new T.IcosahedronGeometry(0.5, 0),
    drop: new T.OctahedronGeometry(0.5),
    loop: new T.TorusGeometry(0.5, 0.031, 6, 30),
    fine: new T.TorusGeometry(0.5, 0.0073, 4, 72),
  };
  const profile = new T.Shape();
  profile.moveTo(-0.48, -0.49);
  profile.lineTo(0.48, -0.49);
  profile.lineTo(0.48, 0.24);
  profile.quadraticCurveTo(0.46, 0.49, 0, 0.49);
  profile.quadraticCurveTo(-0.46, 0.49, -0.48, 0.24);
  profile.closePath();
  g.back = new T.ExtrudeGeometry(profile, {
    depth: 0.68,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.16,
    curveSegments: 6,
  }).translate(0, 0, -0.34);
  let rng = 5707;
  const rand = () => (rng = (rng * 16807) % 2147483647) / 2147483647;
  function batch(parent) {
    let bins = {},
      dummy = new T.Object3D();
    function store(name, k) {
      dummy.updateMatrix();
      (bins[name] ??= []).push([
        dummy.matrix.clone(),
        new T.Color(k, rand(), rand()),
      ]);
    }
    function put(name, x, y, z, w, h, d, k = 0, yaw = 0, roll = 0, pitch = 0) {
      dummy.position.set(x, y, z);
      dummy.rotation.set(pitch, yaw, roll, "YXZ");
      dummy.scale.set(w, h, d);
      store(name, k);
    }
    function line(a, b, r, k = 1) {
      let v = new T.Vector3(...a),
        w = new T.Vector3(...b);
      dummy.position.copy(v).lerp(w, 0.5);
      dummy.scale.set(r, w.distanceTo(v) + 0.002, r);
      dummy.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        w.sub(v).normalize(),
      );
      store("cube", k);
    }
    function finish() {
      for (let [name, items] of Object.entries(bins)) {
        let mesh = new T.InstancedMesh(g[name], mat, items.length);
        items.forEach(([m, c], i) => {
          mesh.setMatrixAt(i, m);
          mesh.setColorAt(i, c);
        });
        parent.add(mesh);
      }
      bins = {};
    }
    return { put, box: (...x) => put("cube", ...x), line, finish };
  }
  return { batch, rand };
}
