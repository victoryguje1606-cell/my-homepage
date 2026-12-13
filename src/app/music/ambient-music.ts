/**
 * 여름날의 그리움을 담은 오르골 배경음악을 브라우저에서 직접 연주합니다
 * (Web Audio API, 음원 파일 없음, 직접 작곡한 곡).
 *
 * - 다장조, 120BPM, 16마디
 *   F → G → Em → Am → Dm → G → C → C7 (두 번, 끝은 C로 마무리)
 * - 통통 튀는 5음계 위주의 선율 + 쉬지 않고 흐르는 8분음표 반주
 * - 오르골 음색: 맑은 기본음 + 빨리 사라지는 금속성 배음, 높은 음일수록 짧게 울림
 * - 반복할 때마다 한 번씩 선율을 한 옥타브 아래로 겹쳐 더 풍성하게
 */

const BPM = 120;
const EIGHTH = 60 / BPM / 2;
const VOLUME = 0.5;
const LOOKAHEAD = 0.3; // 초
const TICK_MS = 80;
const STEPS_PER_BAR = 8;

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

// 반주 음: [근음, 5도, 옥타브, 10도]
const F = [53, 60, 65, 69];
const G = [55, 62, 67, 71];
const Em = [52, 59, 64, 67];
const Am = [57, 64, 69, 72];
const Dm = [50, 57, 62, 65];
const C = [48, 55, 60, 64];
const C7 = [48, 55, 58, 64];
const BARS = [F, G, Em, Am, Dm, G, C, C7, F, G, Em, Am, Dm, G, C, C];
const ACC_PATTERN = [0, 1, 2, 1, 3, 1, 2, 1];

// 16마디 선율: [8분음표 위치(0..127), 음]
const MELODY: Array<[number, number]> = [
  [0, 81], [2, 84], [3, 86], [4, 88], [6, 86],
  [8, 84], [10, 86], [12, 79], [14, 81],
  [16, 79], [18, 76], [19, 79], [20, 83], [22, 79],
  [24, 81], [28, 76], [30, 79],
  [32, 77], [34, 81], [35, 84], [36, 86], [38, 84],
  [40, 83], [42, 84], [44, 86], [46, 91],
  [48, 88], [50, 84], [52, 79], [54, 84],
  [56, 82], [58, 81], [60, 79], [62, 76],
  [64, 81], [66, 84], [67, 86], [68, 88], [70, 89],
  [72, 91], [74, 89], [76, 88], [78, 86],
  [80, 88], [82, 83], [83, 84], [84, 86], [86, 83],
  [88, 84], [90, 81], [92, 76], [94, 81],
  [96, 86], [98, 84], [99, 86], [100, 89], [102, 86],
  [104, 84], [106, 83], [108, 79], [110, 86],
  [112, 84], [114, 88], [116, 91], [118, 96],
  [120, 91], [124, 84],
];
const MELODY_AT = new Map(MELODY);
const PHRASE_STEPS = BARS.length * STEPS_PER_BAR;

export class AmbientMusic {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private dry!: GainNode;
  private wet!: GainNode;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextTime = 0;
  private step = 0;
  private stopToken = 0;

  /** 실제로 소리가 나는 상태인지 (브라우저가 재생을 허용했는지) */
  get audible() {
    return this.ctx?.state === "running";
  }

  private init() {
    // iOS 사파리: 무음 스위치가 켜져 있어도 재생되도록 (지원 브라우저만)
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = "playback";

    const ctx = new AudioContext({ latencyHint: "playback" });
    this.ctx = ctx;

    // 전체 음량 + 가벼운 압축으로 소리가 튀지 않게
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    comp.attack.value = 0.005;
    comp.release.value = 0.2;
    comp.connect(ctx.destination);

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(comp);

    // 오르골의 쨍한 고음을 살짝 누그러뜨림
    const tone = ctx.createBiquadFilter();
    tone.type = "highshelf";
    tone.frequency.value = 5000;
    tone.gain.value = -6;
    tone.connect(this.master);

    this.dry = ctx.createGain();
    this.dry.gain.value = 0.8;
    this.dry.connect(tone);

    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(ctx, 2.4);
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.35;
    this.wet.connect(reverb);
    reverb.connect(tone);
  }

  private impulse(ctx: AudioContext, seconds: number) {
    const len = Math.round(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.5;
    }
    return buf;
  }

  /** 반드시 사용자 동작(클릭·터치·키 입력) 안에서 처음 호출해야 소리가 납니다. */
  start() {
    if (!this.ctx) this.init();
    const ctx = this.ctx!;
    this.stopToken++;
    void ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(VOLUME, now + 1.2);
    if (!this.timer) {
      this.step = 0; // 항상 처음부터
      this.nextTime = now + 0.1;
      this.timer = setInterval(() => this.schedule(), TICK_MS);
      this.schedule();
    }
  }

  /** 천천히 줄인 뒤 멈춤 */
  stop() {
    const ctx = this.ctx;
    if (!ctx) return;
    const token = ++this.stopToken;
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.6);
    setTimeout(() => {
      if (token !== this.stopToken) return; // 그 사이 다시 켜짐
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      void ctx.suspend();
    }, 700);
  }

  /** 탭이 숨겨졌을 때 잠시 멈춤 / 다시 보일 때 이어서 */
  async setHidden(hidden: boolean) {
    if (!this.ctx || !this.timer) return;
    if (hidden) {
      await this.ctx.suspend();
    } else {
      await this.ctx.resume();
      this.nextTime = Math.max(this.nextTime, this.ctx.currentTime + 0.1);
    }
  }

  dispose() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    void this.ctx?.close();
    this.ctx = null;
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    // 오래 멈췄다 돌아오면 밀린 음을 한꺼번에 내지 않도록
    if (this.nextTime < ctx.currentTime - 0.2) this.nextTime = ctx.currentTime + 0.05;
    while (this.nextTime < ctx.currentTime + LOOKAHEAD) {
      this.playStep(this.step, this.nextTime);
      this.step++;
      this.nextTime += EIGHTH;
    }
  }

  private playStep(step: number, t: number) {
    const inPhrase = step % PHRASE_STEPS;
    const inBar = inPhrase % STEPS_PER_BAR;
    const chord = BARS[Math.floor(inPhrase / STEPS_PER_BAR)];
    const cycle = Math.floor(step / PHRASE_STEPS);
    // 태엽 오르골처럼 아주 미세하게 들쭉날쭉
    const jitter = () => Math.random() * 0.012;

    // 흐르는 반주 (마디 첫 박은 조금 더 또렷하게)
    const acc = chord[ACC_PATTERN[inBar]];
    this.musicBox(acc, t + jitter(), inBar === 0 ? 0.07 : 0.045);

    // 선율 (두 번째 반복마다 한 옥타브 아래를 겹침)
    const note = MELODY_AT.get(inPhrase);
    if (note) {
      this.musicBox(note, t + jitter(), 0.12);
      if (cycle % 2 === 1) this.musicBox(note - 12, t + jitter(), 0.06);
    }
  }

  /** 오르골 빗살 소리: 기본음 + 빨리 사라지는 금속성 배음, 높은 음일수록 짧게 */
  private musicBox(note: number, t: number, gain: number) {
    const ctx = this.ctx!;
    const f = hz(note);
    const decay = Math.min(3.2, Math.max(1.1, 3.2 - (note - 60) * 0.05));
    const out = ctx.createGain();
    out.gain.value = gain;
    out.connect(this.dry);
    out.connect(this.wet);

    const partials: Array<[ratio: number, level: number, decay: number]> = [
      [1, 1, decay],
      [2.005, 0.22, decay * 0.3],
      [5.4, 0.07, 0.12],
    ];
    for (const [ratio, level, d] of partials) {
      if (f * ratio > 16000) continue;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f * ratio;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(level, t + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc.connect(env);
      env.connect(out);
      osc.start(t);
      osc.stop(t + d + 0.05);
    }
  }
}
