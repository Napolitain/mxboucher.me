/** Each instance is one call, drawn as a box. Its place wraps around, so the flight never ends. */
export const vertexShader = `#version 300 es
precision highp float;
in vec3 corner;
in vec3 normal;
in vec4 place;   // thread, depth, start, length
in float heat;
uniform mat4 camera;
uniform vec3 eye;
uniform float travelled;
uniform float duration;
out vec3 local;
out vec3 size;
flat out vec3 facing;
out float warmth;
out float range;
void main() {
    float along = mod(place.z - travelled, duration);
    size = vec3(1.7, 0.42, max(0.08, place.w - 0.1));
    local = corner * size;
    float lane = (place.x - 6.5) * 2.6;
    vec3 world = vec3(lane - 0.85, place.y * 0.46, -along) + vec3(local.x, local.y, -local.z);
    facing = normal;
    warmth = heat;
    range = distance(world, eye);
    gl_Position = camera * vec4(world, 1.0);
}`;

export const fragmentShader = `#version 300 es
precision highp float;
in vec3 local;
in vec3 size;
flat in vec3 facing;
in float warmth;
in float range;
uniform vec3 ground;
uniform vec3 ink;
uniform vec3 accent;
out vec4 color;
void main() {
    // Distance to the nearest edge of this face, for a crisp outline at any range.
    vec3 inside = min(local, size - local) + abs(facing) * 10.0;
    float edge = min(inside.x, min(inside.y, inside.z));
    float outline = 1.0 - smoothstep(0.0, fwidth(edge) * 1.4 + 0.004, edge);
    float light = 0.10 + 0.16 * max(facing.y, 0.0) + 0.07 * abs(facing.x);
    vec3 calm = mix(ground, ink, light + outline * 0.30);
    vec3 hot = mix(ground, accent, 0.35 + 0.55 * warmth + 0.25 * max(facing.y, 0.0) + outline * 0.3);
    vec3 surface = warmth > 0.0 ? hot : calm;
    float fog = 1.0 - exp(-pow(range / 46.0, 2.0));
    color = vec4(mix(surface, ground, fog), 1.0);
}`;
