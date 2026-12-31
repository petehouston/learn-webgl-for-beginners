#version 300 es
#include common
uniform sampler2D mirror;      // the island upside down
uniform sampler2D light;
in vec3 place;
in vec4 screen;
out vec4 color;

void main() {
  float far = distance(place, eye);
  vec2 p = place.xz;
  vec2 small = texture(noise, p / 61.0 + time * vec2(0.013, 0.021)).rg
    + texture(noise, p.yx / 37.0 - time * vec2(0.019, 0.011)).rg - 1.0;
  vec2 large = texture(noise, p / 420.0 + time * 0.004).rg
    + texture(noise, p.yx / 290.0 - time * 0.005).rg - 1.0;
  vec2 wave = small * 0.5 * exp(-far / 900.0) + large * 0.34 * exp(-far / 9000.0);
  vec3 n = normalize(vec3(wave.x * 0.5, 1.0, wave.y * 0.5));
  vec3 toEye = normalize(eye - place);

  // The reflection: the island if there is one, or else the sky
  vec2 uv = screen.xy / screen.w * 0.5 + 0.5;
  vec4 land = texture(mirror, uv + n.xz * vec2(0.14, 0.2));
  vec3 back = reflect(-toEye, n);
  back.y = abs(back.y);
  vec3 sky = skyColor(back);
  vec3 image = mix(sky, pow(land.rgb, vec3(2.2)) * 0.9, land.a);
  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(n, toEye), 0.0), 5.0);

  // The water itself: turquoise in the shallow, dark blue in the deep
  float inside = step(max(abs(p.x), abs(p.y)), WORLD / 2.0 - 20.0);
  float depth = mix(90.0, max(-heightAt(p), 0.0), inside);
  float shade = mix(1.0, texture(light, p / WORLD + 0.5).r, inside);
  shade *= 1.0 - 0.6 * cloudAt(p + lamp.xz / max(lamp.y, 0.1) * 2600.0);
  vec3 bright = lampColor * (0.1 + 0.25 * shade) + skyColor(vec3(0.0, 1.0, 0.0)) * 0.7;
  vec3 body = mix(vec3(0.03, 0.3, 0.3), vec3(0.006, 0.045, 0.09), 1.0 - exp(-depth / 14.0));
  body *= bright;
  float near = max(dot(back, lamp), 0.0);
  float glint = pow(near, 420.0) * 16.0 + pow(near, 40.0) * 0.18;
  vec3 total = mix(body, image, fresnel) + lampColor * glint * shade * fresnel * 3.0;

  // Foam rolls against the beach
  float foam = texture(noise, p / 23.0 + time * 0.01).b;
  float roll = sin(depth * 2.2 + time * 1.1 + foam * 4.0) * 0.5 + 0.5;
  foam = smoothstep(2.6, 0.2, depth) * smoothstep(0.45, 0.7, foam * 0.6 + roll * 0.5);
  foam *= exp(-far / 2500.0);
  total = mix(total, bright * 1.5, foam * 0.85);

  float see = clamp(1.0 - exp(-depth * 0.35) + fresnel + foam, 0.0, 1.0);
  color = vec4(toScreen(addAir(total, place)), 1.0) * see;
}
