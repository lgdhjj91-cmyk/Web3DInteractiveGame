let renderGameFrame: (() => void) | null = null;
let activeRegistration: symbol | null = null;

export function registerGameFrameRenderer(render: () => void): () => void {
  const registration = Symbol();
  renderGameFrame = render;
  activeRegistration = registration;

  return () => {
    if (activeRegistration === registration) {
      renderGameFrame = null;
      activeRegistration = null;
    }
  };
}

export function renderGameFrameForCapture(): boolean {
  if (!renderGameFrame) return false;

  renderGameFrame();
  return true;
}
