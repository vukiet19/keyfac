import type { MeshStandardMaterial } from 'three'

// Fine injection-mold texture in object space. Fade it below the pixel footprint
// to avoid sparkling when the board rotates or moves away from the camera.
export function finishSurface(m: MeshStandardMaterial, mmPerUnit: number, strength: number) {
  m.customProgramCacheKey = () => 'keyfac-grain-v1'
  m.onBeforeCompile = (program) => {
    program.uniforms.uGrain = { value: [mmPerUnit, strength] }
    program.vertexShader =
      'varying vec3 localSurface;\n' +
      program.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n localSurface=position;',
      )
    program.fragmentShader =
      'varying vec3 localSurface; uniform vec2 uGrain;\n' +
      program.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
    vec3 micro = localSurface * (uGrain.x * 8.);
    float resolution=1.-smoothstep(.6,2.,length(fwidth(micro)));
    vec3 p=fract(floor(micro)*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    float speck=(fract((p.x+p.y)*p.z)-.5)*resolution*uGrain.y;
    diffuseColor.rgb*=1.+speck;
    roughnessFactor=clamp(roughnessFactor+speck,.18,1.);`,
      )
  }
  return m
}
