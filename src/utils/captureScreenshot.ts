export const photoFrameOptions = ["none", "cream", "sticker", "polaroid"] as const;
export type PhotoFrame = (typeof photoFrameOptions)[number];

export function createScreenshotFilename(now = new Date()) {
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `my-3d-world-${year}-${month}-${day}.png`;
}

export async function captureScreenshot(source: HTMLCanvasElement, frame: PhotoFrame, now = new Date()) {
  const output = document.createElement("canvas");
  const border = frame === "none" ? 0 : Math.max(24, Math.round(Math.min(source.width, source.height) * 0.045));
  const bottom = frame === "polaroid" ? border * 2 : border;
  output.width = source.width + border * 2;
  output.height = source.height + border + bottom;
  const context = output.getContext("2d");
  if (!context) throw new Error("Screenshot canvas is unavailable.");

  context.fillStyle = frame === "sticker" ? "#f7dce6" : "#fff8e8";
  context.fillRect(0, 0, output.width, output.height);
  context.drawImage(source, border, border, source.width, source.height);
  if (frame === "sticker") drawStickerFrame(context, output.width, output.height, border);
  if (frame === "polaroid") {
    context.fillStyle = "#796e63";
    context.font = `${Math.max(18, border * 0.52)}px system-ui, sans-serif`;
    context.textAlign = "center";
    context.fillText("My Pastel Plaza", output.width / 2, output.height - border * 0.62);
  }

  const blob = await new Promise<Blob>((resolve, reject) => output.toBlob((value) => value ? resolve(value) : reject(new Error("Screenshot could not be encoded.")), "image/png"));
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = createScreenshotFilename(now);
  link.click();
  URL.revokeObjectURL(url);
}

function drawStickerFrame(context: CanvasRenderingContext2D, width: number, height: number, border: number) {
  const colors = ["#f3b7c8", "#f5d98f", "#a9d9cd", "#b9cbed"];
  for (let index = 0; index < 12; index += 1) {
    const x = border * 0.45 + (index % 4) * ((width - border * 0.9) / 3);
    const y = index < 4 ? border * 0.45 : index < 8 ? height - border * 0.45 : border + ((index - 8) * (height - border * 2)) / 3;
    context.beginPath();
    context.fillStyle = colors[index % colors.length];
    context.arc(index < 8 ? x : index % 2 === 0 ? border * 0.45 : width - border * 0.45, y, Math.max(5, border * 0.16), 0, Math.PI * 2);
    context.fill();
  }
}

