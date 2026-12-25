export type Vector = readonly [x: number, y: number, z: number];

function cross(a: Vector, b: Vector): Vector {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function dot(a: Vector, b: Vector): number {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function unit(a: Vector): Vector {
    const length = Math.hypot(...a) || 1;
    return [a[0] / length, a[1] / length, a[2] / length];
}

export interface CameraOptions {
    eye: Vector;
    target: Vector;
    /** Vertical angle of view in radians. */
    angle: number;
    /** Width divided by height. */
    aspect: number;
    near: number;
    far: number;
}

/** A perspective camera as a 4 by 4 matrix in the column order that WebGL expects. */
export function cameraMatrix(options: CameraOptions): Float32Array {
    const { eye, target, angle, aspect, near, far } = options;
    const back = unit([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
    const right = unit(cross([0, 1, 0], back));
    const up = cross(back, right);
    const tall = 1 / Math.tan(angle / 2);
    const wide = tall / aspect;
    const depth = (far + near) / (near - far);
    const push = (2 * far * near) / (near - far);
    const away = -dot(back, eye);
    // prettier-ignore
    return new Float32Array([
        right[0] * wide, up[0] * tall, back[0] * depth, -back[0],
        right[1] * wide, up[1] * tall, back[1] * depth, -back[1],
        right[2] * wide, up[2] * tall, back[2] * depth, -back[2],
        -dot(right, eye) * wide, -dot(up, eye) * tall, away * depth + push, -away,
    ]);
}
