export enum FractalKind {
    Mandelbrot = 'mandelbrot',
    Julia = 'julia',
}

export enum Precision {
    Regular = 'regular',
    High = 'high',
}
export interface TaskBase {
    width: number;
    height: number;
    iterations: number;
    colorOffset: number;
    convergedColor: IRGB;
}

interface RegularPrecisionMandelbrotTask extends TaskBase {
    kind: FractalKind.Mandelbrot;
    precision: Precision.Regular;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    da: number;
    db: number;
}
interface HighPrecisionMandelbrotTask extends TaskBase {
    kind: FractalKind.Mandelbrot;
    precision: Precision.High;
    x1: string;
    y1: string;
    x2: string;
    y2: string;
    da: string;
    db: string;
}

interface RegularPrecisionJuliaTask extends TaskBase {
    kind: FractalKind.Julia;
    precision: Precision.Regular;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    cRe: number;
    cIm: number;
    da: number;
    db: number;
}
interface HighPrecisionJuliaTask extends TaskBase {
    kind: FractalKind.Julia;
    precision: Precision.High;
    x1: string;
    y1: string;
    x2: string;
    y2: string;
    cRe: string;
    cIm: string;
    da: string;
    db: string;
}

export type MandelbrotTask = RegularPrecisionMandelbrotTask | HighPrecisionMandelbrotTask;
export type JuliaTask = RegularPrecisionJuliaTask | HighPrecisionJuliaTask;
export type Task = MandelbrotTask | JuliaTask;

export type IRGB = [number, number, number];
export type RGBColorPalette = IRGB[];

export type CalculateActionPayload = {
    task: Task;
    workerId: number;
    lineToDo: number;
    rgb: RGBColorPalette;
};

export type RunningMandelbrotWorkerData = CalculateActionPayload & {
    isRunning: true;
};

export type NotRunningMandelbrotWorkerData = {
    isRunning: false;
};

export type WorkerData = RunningMandelbrotWorkerData | NotRunningMandelbrotWorkerData;

type CalculateMessage = {
    type: 'calculate';
    payload: CalculateActionPayload;
};

type ForceStopMessage = {
    type: 'force_stop';
};

type NextLineMessage = {
    type: 'next_line';
    payload: {
        y: number;
    };
};

type FinishMessage = { type: 'finish' };

type DrawLineMessage = {
    type: 'draw_line';
    payload: {
        y: number;
        lineBuffer: ArrayBufferLike;
    };
};

/** Messages sent to workers. */
export type MandelbrotWorkerMessageData = CalculateMessage | ForceStopMessage | NextLineMessage;

/** Messages received from workers. */
export type MandelbrotMessageData = FinishMessage | DrawLineMessage;
