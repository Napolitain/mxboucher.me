/** The few WebGL 2 helpers that raw shader exhibits share. */
export function createProgram(
    gl: WebGL2RenderingContext,
    vertex: string,
    fragment: string,
): WebGLProgram {
    const program = gl.createProgram();
    for (const [kind, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
        const shader = gl.createShader(kind);
        if (!shader) throw new Error('WebGL could not create a shader');
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(
            `WebGL could not link: ${gl.getProgramInfoLog(program) ?? 'no reason given'}`,
        );
    return program;
}

/** Positions and normals of the 12 triangles of a cube from 0 to 1. */
export function cubeVertices(): Float32Array {
    const data: number[] = [];
    for (const axis of [0, 1, 2])
        for (const side of [0, 1]) {
            for (const [u, v] of [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 0],
                [1, 1],
                [0, 1],
            ] as const) {
                const corner = [0, 0, 0];
                corner[axis] = side;
                corner[(axis + 1) % 3] = u;
                corner[(axis + 2) % 3] = v;
                const normal = [0, 0, 0];
                normal[axis] = side * 2 - 1;
                data.push(...corner, ...normal);
            }
        }
    return new Float32Array(data);
}

export interface Attribute {
    name: string;
    size: number;
}

/** Fills a buffer and describes its interleaved numbers to the program. */
export function bindAttributes(
    gl: WebGL2RenderingContext,
    program: WebGLProgram,
    data: Float32Array,
    attributes: Attribute[],
    perInstance: boolean,
): void {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = attributes.reduce((total, { size }) => total + size, 0) * 4;
    let offset = 0;
    for (const { name, size } of attributes) {
        const location = gl.getAttribLocation(program, name);
        if (location >= 0) {
            gl.enableVertexAttribArray(location);
            gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
            if (perInstance) gl.vertexAttribDivisor(location, 1);
        }
        offset += size * 4;
    }
}
