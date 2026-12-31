#version 300 es
precision highp float;
uniform sampler2D picture;
uniform vec2 way;                  // one step to the side or down
in vec2 uv;
out vec4 color;

void main() {
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (float i = -12.0; i <= 12.0; i += 1.0) {
    float weight = exp(-i * i / 50.0);
    sum += texture(picture, uv + way * i).rgb * weight;
    total += weight;
  }
  color = vec4(sum / total, 1.0);
}
