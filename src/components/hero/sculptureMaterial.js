// The live glass samples a half-resolution pass of the rear facets. Both
// materials reflect the same fixed studio cards as the folds rotate.
export const ribbonVertex = `
  attribute vec2 section;
  varying vec3 vNormal;
  varying vec3 vPoint;
  varying vec2 vSection;
  void main() {
    vPoint = (modelMatrix * vec4(position,1.)).xyz;
    vNormal = mat3(modelMatrix) * normal;
    vSection = section;
    gl_Position = projectionMatrix * viewMatrix * vec4(vPoint,1.);
  }
`;

export const ribbonFragment = `
  uniform float silver;
  uniform vec2 resolution;
  uniform sampler2D backGlass;
  varying vec3 vNormal;
  varying vec3 vPoint;
  varying vec2 vSection;

  float card(vec3 ray, vec3 aim, vec2 size, float feather) {
    vec3 n = normalize(aim);
    vec3 u = normalize(cross(vec3(0.,1.,0.),n));
    vec3 v = cross(n,u);
    float facing = dot(ray,n);
    vec2 plane = abs(vec2(dot(ray,u),dot(ray,v))) / max(.02,facing);
    vec2 edge = smoothstep(size,size+feather,plane);
    return (1.-edge.x)*(1.-edge.y)*step(0.,facing);
  }
  float studio(vec3 ray) {
    float light = mix(.025,.34,.5+.5*ray.y);
    light += .83*card(ray,vec3(-.75,.84,.55),vec2(.32,.78),.13);
    light += .68*card(ray,vec3(.87,.16,-.34),vec2(.14,1.06),.09);
    light += .87*card(ray,vec3(.1,1.,-.41),vec2(1.05,.17),.12);
    light += .43*card(ray,vec3(-.5,-.33,-.92),vec2(.75,.33),.25);
    light += .79*card(ray,vec3(-.87,-.22,.21),vec2(.07,.80),.05);
    light *= 1.-.75*card(ray,vec3(.43,-.09,.87),vec2(.18,.92),.17);
    return light+.50*card(ray,vec3(-.04,-.67,.78),vec2(.62,.045),.04);
  }
  void main() {
    vec3 n = normalize(vNormal);
    vec3 view = normalize(cameraPosition-vPoint);
    if (dot(n,view)<0.) n = -n;
    float edge = 1.-max(0.,dot(n,view));
    float reflection = studio(reflect(-view,n));
    vec3 ray = refract(-view,n,1./1.52);
    float face = abs(vSection.x);
    #ifdef REAR_PASS
      float light = .09+.77*studio(reflect(ray,n));
    #else
      vec2 uv = gl_FragCoord.xy/resolution + ray.xy*.028;
      vec4 exitLight = texture2D(backGlass,clamp(uv,vec2(.001),vec2(.999)));
      float interior = mix(.043,exitLight.r,exitLight.a);
      float glass = mix(.12+.52*interior,reflection,.27+.61*edge*edge);
      glass += .14*studio(reflect(ray,normalize(n+vec3(.12,-.25,-1.4))));
      float metal = .065+.94*reflection;
      float bevel = smoothstep(.87,.96,face);
      float light = mix(glass,metal,max(silver,bevel));
      light += .12*(1.-smoothstep(.004,.019,abs(face-.90)));
    #endif
    gl_FragColor = vec4(vec3(light),1.);
  }
`;
