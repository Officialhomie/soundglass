export const VERT_SHADER = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

export const FRAG_SHADER = `
  precision mediump float;

  uniform vec3 iResolution;
  uniform vec2 uImgRes;
  uniform vec2 uCardPos;
  uniform vec2 uCardHalf;
  uniform float uWhite;
  uniform sampler2D iChannel0;

  vec2 coverUv(vec2 uv) {
    float ca = iResolution.x / iResolution.y;
    float ia = uImgRes.x / uImgRes.y;
    vec2 s = ca > ia ? vec2(1.0, ia / ca) : vec2(ca / ia, 1.0);
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    const float POWER_EXPONENT = 6.0;
    vec2 fragCoord = gl_FragCoord.xy;
    vec2 uv = fragCoord / iResolution.xy;

    vec2 d = (fragCoord - uCardPos) / uCardHalf;
    float roundedBox = pow(abs(d.x), POWER_EXPONENT) + pow(abs(d.y), POWER_EXPONENT);

    float rb1 = clamp((1.0 - roundedBox) * 8.0, 0.0, 1.0);
    float rb2 = clamp((0.955 - roundedBox * 0.95) * 16.0, 0.0, 1.0) -
                clamp((0.91  - roundedBox * 0.95) * 16.0, 0.0, 1.0);
    float rb3 = clamp((1.5 - roundedBox * 1.1) * 2.0, 0.0, 1.0) -
                clamp((1.0 - roundedBox * 1.1) * 2.0, 0.0, 1.0);

    vec4 bg = texture2D(iChannel0, coverUv(uv));
    float transition = smoothstep(0.0, 1.0, rb1 + rb2);
    vec4 color = bg;

    if (transition > 0.0) {
      vec2 cuv = uCardPos / iResolution.xy;
      vec2 lens = cuv + (uv - cuv) * (1.0 - roundedBox * 0.22);

      vec4 acc = vec4(0.0);
      float total = 0.0;
      for (float x = -4.0; x <= 4.0; x++) {
        for (float y = -4.0; y <= 4.0; y++) {
          vec2 off = vec2(x, y) * 1.2 / iResolution.xy;
          acc += texture2D(iChannel0, coverUv(lens + off));
          total += 1.0;
        }
      }
      acc /= total;

      float dy = uv.y - cuv.y;
      float gradient = clamp((clamp(dy, 0.0, 0.2) + 0.1) / 2.0, 0.0, 1.0) +
                       clamp((clamp(-dy, -1000.0, 0.2) * rb3 + 0.1) / 2.0, 0.0, 1.0);
      vec4 lighting = clamp(acc + vec4(rb1) * gradient + vec4(rb2) * 0.3, 0.0, 1.0);

      lighting = mix(lighting, vec4(1.0), uWhite * 0.97);
      color = mix(bg, lighting, transition);
    }

    gl_FragColor = vec4(color.rgb, 1.0);
  }
`;
