import { cameraMatrix } from '../../lib/camera';
import type { Rgb } from '../../lib/color';
import { bindAttributes, createProgram, cubeVertices } from '../gl';
import { addCanvas, createLoop, fitCanvas, onSchemeChange, readPalette } from '../surface';
import type { Mount } from '../types';
import { DURATION, recording } from './recording';
import { fragmentShader, vertexShader } from './shaders';

const SPEED = 5;
const CUBE_CORNERS = 36;
/** Below the ground, so that the horizon sits near the top of the picture. */
const FOCUS_HEIGHT = -2.2;

export const mount: Mount = (host) => {
    const canvas = addCanvas(host);
    const gl = canvas.getContext('webgl2', {
        antialias: true,
        alpha: false,
        powerPreference: 'low-power',
    });
    if (!gl) {
        canvas.remove();
        throw new Error('WebGL 2 is missing');
    }
    const stop = new AbortController();
    const { signal } = stop;
    const program = createProgram(gl, vertexShader, fragmentShader);
    const calls = recording();
    const instances = new Float32Array(
        calls.flatMap((call) => [call.thread, call.depth, call.start, call.length, call.heat]),
    );
    gl.useProgram(program);
    bindAttributes(
        gl,
        program,
        cubeVertices(),
        [
            { name: 'corner', size: 3 },
            { name: 'normal', size: 3 },
        ],
        false,
    );
    bindAttributes(
        gl,
        program,
        instances,
        [
            { name: 'place', size: 4 },
            { name: 'heat', size: 1 },
        ],
        true,
    );
    gl.enable(gl.DEPTH_TEST);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const places = {
        camera: uniform('camera'),
        eye: uniform('eye'),
        travelled: uniform('travelled'),
    };
    gl.uniform1f(uniform('duration'), DURATION);
    const look = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let time = 0;

    const draw = (now: number): void => {
        time = now;
        look.x += (look.targetX - look.x) * 0.04;
        look.y += (look.targetY - look.y) * 0.04;
        const sway = Math.sin(now * 0.12);
        const eye = [
            sway * 5 + look.x * 2.5,
            8.5 + Math.sin(now * 0.17) * 0.9 - look.y,
            3,
        ] as const;
        const target = [sway * 2.5 + look.x * 6, FOCUS_HEIGHT, -18] as const;
        const aspect = canvas.width / canvas.height;
        const angle = aspect < 1 ? 1.25 : 0.9;
        const camera = cameraMatrix({ eye, target, angle, aspect, near: 0.1, far: 160 });
        gl.uniformMatrix4fv(places.camera, false, camera);
        gl.uniform3fv(places.eye, eye);
        gl.uniform1f(places.travelled, now * SPEED);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, CUBE_CORNERS, calls.length);
    };
    const recolor = (): void => {
        const palette = readPalette(host);
        const part = (color: Rgb) => color.map((value) => value / 255) as [number, number, number];
        gl.uniform3fv(uniform('ground'), part(palette.ground));
        gl.uniform3fv(uniform('ink'), part(palette.ink));
        gl.uniform3fv(uniform('accent'), part(palette.accent));
        gl.clearColor(...part(palette.ground), 1);
    };
    const resize = (): void => {
        fitCanvas(canvas, 1.5);
        gl.viewport(0, 0, canvas.width, canvas.height);
        draw(time);
    };

    recolor();
    resize();
    onSchemeChange(() => {
        recolor();
        draw(time);
    }, signal);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const loop = createLoop(draw);
    addEventListener(
        'pointermove',
        (event) => {
            look.targetX = event.clientX / innerWidth - 0.5;
            look.targetY = event.clientY / innerHeight - 0.5;
        },
        { signal, passive: true },
    );
    // If the browser takes the graphics card away, show the static picture again.
    canvas.addEventListener(
        'webglcontextlost',
        () => {
            loop.pause();
            canvas.remove();
            host.dataset.state = 'fallback';
        },
        { signal },
    );
    return {
        ...loop,
        destroy() {
            loop.pause();
            stop.abort();
            observer.disconnect();
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            canvas.remove();
        },
    };
};
