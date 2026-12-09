import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Vector3 } from "three";

// A wide return fold threads behind a narrower blade. The two paths meet
// at different depths, leaving a pocket of open space between their crests.
// Each station controls the spine (xyz), width, roll and thickness.
const folds = [
  [
    [.66,1.48,-.67, .10,-.82,.028], [-.26,1.14,-.51, .40,-.59,.065],
    [-1.04,.61,-.18, .32,.21,.089], [-.94,.29,.18, .30,.85,.109],
    [-.25,-.01,.47, .48,.49,.135], [.55,-.43,.57, .45,-.10,.13],
    [.98,-.91,.39, .34,-.63,.083], [1.03,-1.36,.10, .11,-.98,.033],
  ],
  [
    [-1.41,-.77,-.24, .09,-.86,.024], [-.89,-.69,-.08, .25,-.50,.061],
    [-.18,-.43,.42, .34,.11,.083], [.39,.04,.70, .39,.80,.109],
    [.91,.45,.24, .30,1.05,.089], [.88,.65,-.28, .24,.74,.068],
    [.43,.82,-.57, .26,-.24,.05], [.10,1.02,-.76, .075,-.65,.022],
  ],
];

export function makeFold(index, compact) {
  const stations = folds[index];
  const spine = new CatmullRomCurve3(stations.map(([x,y,z]) => new Vector3(x,y,z)));
  const profile = new CatmullRomCurve3(stations.map(s => new Vector3(...s.slice(3))), false, "catmullrom", .4);
  const rows = compact ? 93 : 149;
  const sides = compact ? 48 : 76;
  const positions = [], section = [], indices = [];
  const side = new Vector3(), depth = new Vector3(), point = new Vector3();
  for (let row = 0; row < rows; row++) {
    const t = row/(rows-1);
    const center = spine.getPoint(t), tangent = spine.getTangent(t);
    const { x: width, y: roll, z: thickness } = profile.getPoint(t);
    side.set(-tangent.y,tangent.x,0).normalize().applyAxisAngle(tangent,roll);
    depth.crossVectors(tangent,side).normalize();
    const tip = Math.min(1, Math.pow(Math.min(t,1-t)*12,.7));
    for (let j = 0; j < sides; j++) {
      const angle = j*2*Math.PI/sides;
      const c = Math.cos(angle), s = Math.sin(angle);
      // Coined flutes grow out of a central crease and die into the beveled edge.
      const ridge = .17*(1-Math.abs(c-.16)) + .009*Math.cos((c+.13)*12)*s*s;
      point.copy(center).addScaledVector(side,c*width*tip)
        .addScaledVector(depth,(s*thickness + ridge)*tip);
      positions.push(point.x,point.y,point.z);
      section.push(c,s);
      if (row < rows-1) {
        const here = row*sides, next = here+sides, nj = (j+1)%sides;
        indices.push(here+j,here+nj,next+j,here+nj,next+nj,next+j);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position",new Float32BufferAttribute(positions,3));
  geometry.setAttribute("section",new Float32BufferAttribute(section,2));
  geometry.computeVertexNormals();
  return geometry;
}
