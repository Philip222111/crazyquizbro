import { AudioService } from "../audio/AudioService";

async function tension() {
  const rate = 16_000;
  const beat = 0.54;
  const notes = [55, 82.41, 110, 130.81, 55, 73.42, 98, 82.41];
  const count = Math.round(rate * beat * notes.length);
  const buffer = new ArrayBuffer(44 + count * 2);
  const data = new DataView(buffer);
  const ascii = (text: string, start: number) =>
    Array.from(text).forEach((letter, i) =>
      data.setUint8(start + i, letter.charCodeAt(0)),
    );
  ascii("RIFF", 0);
  ascii("WAVEfmt ", 8);
  ascii("data", 36);
  for (const [offset, value] of [
    [4, buffer.byteLength - 8],
    [16, 16],
    [24, rate],
    [28, rate * 2],
    [40, count * 2],
  ])
    data.setUint32(offset!, value!, true);
  for (const [offset, value] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    data.setUint16(offset!, value!, true);
  for (let i = 0; i < count; i++) {
    const elapsed = i / rate;
    const pulse = elapsed % beat;
    const note = notes[Math.floor(elapsed / beat)] ?? notes[0]!;
    const envelope =
      Math.min(1, pulse * 100, (beat - pulse) * 30) * Math.exp(-pulse * 8);
    const tone =
      Math.sin(2 * Math.PI * pulse * note) +
      0.22 * Math.sin(4 * Math.PI * pulse * note);
    data.setInt16(44 + i * 2, Math.round(tone * envelope * 6500), true);
  }
  return buffer;
}

export const showAudio = new AudioService({ match: { music: tension } });
