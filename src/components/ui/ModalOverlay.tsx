import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type PointerEvent } from "react";
import { hotspots } from "../../data/hotspots";
import { recordQuestEvent } from "../../game/questStore";
import { useGalleryContentStore } from "../../store/galleryContentStore";
import { useGameStore } from "../../store/gameStore";
import { useRoomContentStore } from "../../store/roomContentStore";
import { TicTacToeGame } from "./TicTacToeGame";

export function ModalOverlay() {
  const activeModalId = useGameStore((state) => state.activeModalId);
  const closeModal = useGameStore((state) => state.closeModal);
  const hotspot = hotspots.find((item) => item.id === activeModalId);

  if (!hotspot) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="modal-close" type="button" aria-label="Close modal" onClick={closeModal}>
          x
        </button>
        <p className="modal-kicker">{hotspot.label}</p>
        <h1 id="modal-title">{hotspot.modal.title}</h1>
        <p>{hotspot.modal.body}</p>
        {hotspot.modal.variant === "ticTacToe" ? <TicTacToeGame resetLabel={hotspot.modal.actionLabel ?? "Reset"} /> : null}
        {hotspot.modal.variant === "gallery" ? <GalleryModal /> : null}
        <RoomModalContent hotspotId={hotspot.id} variant={hotspot.modal.variant} />
        {hotspot.modal.actionLabel && !isManagedModalVariant(hotspot.modal.variant) ? (
          <button className="modal-action" type="button" onClick={closeModal}>
            {hotspot.modal.actionLabel}
          </button>
        ) : null}
      </section>
    </div>
  );
}

function isManagedModalVariant(variant?: string) {
  return variant === "ticTacToe" || variant === "gallery" || isRoomModalVariant(variant);
}

function isRoomModalVariant(variant?: string) {
  return variant === "photoFrame" || variant === "wallFrame" || variant === "computerBookmarks" || variant === "whiteboardMemo" || variant === "bedSleep";
}

function GalleryModal() {
  const items = useGalleryContentStore((state) => state.content.items);
  const addGalleryItem = useGalleryContentStore((state) => state.addGalleryItem);
  const removeGalleryItem = useGalleryContentStore((state) => state.removeGalleryItem);
  const [text, setText] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [status, setStatus] = useState(items.length > 0 ? "Saved items are shown below." : "Add a picture or wording.");

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
        setStatus("Picture ready to save.");
      }
    });
    reader.addEventListener("error", () => {
      setStatus("Picture could not be loaded.");
    });
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedText = text.trim();

    if (!trimmedText && !photoDataUrl) {
      setStatus("Add a picture or wording first.");
      return;
    }

    addGalleryItem({ text: trimmedText, photoDataUrl });
    setText("");
    setPhotoDataUrl(null);
    setStatus("Gallery item saved.");
    event.currentTarget.reset();
  };

  return (
    <div className="gallery-panel">
      <div className="gallery-grid">
        {items.length === 0 ? <p className="room-panel__empty">No gallery items yet.</p> : null}
        {items.map((item) => (
          <article className="gallery-item" key={item.id}>
            {item.photoDataUrl ? <img src={item.photoDataUrl} alt="" /> : null}
            {item.text ? <p>{item.text}</p> : null}
            <button type="button" onClick={() => removeGalleryItem(item.id)}>
              Remove
            </button>
          </article>
        ))}
      </div>
      <form className="gallery-form" onSubmit={handleSubmit}>
        {photoDataUrl ? (
          <div className="gallery-preview">
            <img src={photoDataUrl} alt="Selected gallery upload" />
          </div>
        ) : null}
        <textarea
          className="memo-field"
          value={text}
          maxLength={220}
          placeholder="Write something for the gallery"
          onChange={(event) => setText(event.target.value)}
        />
        <div className="gallery-actions">
          <label className="file-picker">
            <span>Upload picture</span>
            <input type="file" accept="image/*" onChange={handlePhotoChange} />
          </label>
          <button className="modal-action" type="submit">
            Save item
          </button>
        </div>
        <p className="room-panel__status">{status}</p>
      </form>
    </div>
  );
}

function RoomModalContent({ hotspotId, variant }: { hotspotId: string; variant?: string }) {
  if (variant === "photoFrame") {
    return <PhotoFrameModal />;
  }

  if (variant === "wallFrame") {
    return <WallFrameModal frameId={hotspotId === "room-wall-frame-right" ? "right" : "left"} />;
  }

  if (variant === "computerBookmarks") {
    return <ComputerBookmarksModal />;
  }

  if (variant === "whiteboardMemo") {
    return <WhiteboardMemoModal />;
  }

  if (variant === "bedSleep") {
    return <BedSleepModal />;
  }

  return null;
}

function WallFrameModal({ frameId }: { frameId: "left" | "right" }) {
  const photoDataUrl = useRoomContentStore((state) => state.content.wallFramePhotos[frameId]);
  const setWallFramePhoto = useRoomContentStore((state) => state.setWallFramePhoto);
  const [status, setStatus] = useState(photoDataUrl ? "Current picture is saved in this browser." : "Choose an image for this wall frame.");

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        setWallFramePhoto(frameId, reader.result);
        setStatus("Wall frame picture saved.");
      }
    });
    reader.addEventListener("error", () => {
      setStatus("Picture could not be loaded.");
    });
    reader.readAsDataURL(file);
  };

  return (
    <div className="room-panel">
      <div className="photo-preview">
        {photoDataUrl ? <img src={photoDataUrl} alt="Saved wall frame" /> : <span>No picture yet</span>}
      </div>
      <label className="file-picker">
        <span>Upload picture</span>
        <input type="file" accept="image/*" onChange={handlePhotoChange} />
      </label>
      {photoDataUrl ? (
        <button className="modal-action modal-action--secondary" type="button" onClick={() => setWallFramePhoto(frameId, null)}>
          Remove picture
        </button>
      ) : null}
      <p className="room-panel__status">{status}</p>
    </div>
  );
}

function PhotoFrameModal() {
  const photoDataUrl = useRoomContentStore((state) => state.content.photoDataUrl);
  const setPhotoDataUrl = useRoomContentStore((state) => state.setPhotoDataUrl);
  const [status, setStatus] = useState(photoDataUrl ? "Current photo is saved in this browser." : "Choose an image to fill the frame.");

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
        setStatus("Photo saved.");
      }
    });
    reader.addEventListener("error", () => {
      setStatus("Photo could not be loaded.");
    });
    reader.readAsDataURL(file);
  };

  return (
    <div className="room-panel">
      <div className="photo-preview">
        {photoDataUrl ? <img src={photoDataUrl} alt="Saved room frame" /> : <span>No photo yet</span>}
      </div>
      <label className="file-picker">
        <span>Upload photo</span>
        <input type="file" accept="image/*" onChange={handlePhotoChange} />
      </label>
      {photoDataUrl ? (
        <button className="modal-action modal-action--secondary" type="button" onClick={() => setPhotoDataUrl(null)}>
          Remove photo
        </button>
      ) : null}
      <p className="room-panel__status">{status}</p>
    </div>
  );
}

function ComputerBookmarksModal() {
  const bookmarks = useRoomContentStore((state) => state.content.bookmarks);
  const addBookmarkEntry = useRoomContentStore((state) => state.addBookmarkEntry);
  const removeBookmarkEntry = useRoomContentStore((state) => state.removeBookmarkEntry);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      addBookmarkEntry({ title, url });
      setTitle("");
      setUrl("");
    } catch {
      setError("Enter a full URL like https://example.com.");
    }
  };

  return (
    <div className="room-panel">
      <form className="bookmark-form" onSubmit={handleSubmit}>
        <input value={title} placeholder="Title" onChange={(event) => setTitle(event.target.value)} />
        <input value={url} placeholder="https://example.com" onChange={(event) => setUrl(event.target.value)} />
        <button className="modal-action" type="submit">
          Add bookmark
        </button>
      </form>
      {error ? <p className="room-panel__error">{error}</p> : null}
      <div className="bookmark-list">
        {bookmarks.length === 0 ? <p className="room-panel__empty">No bookmarks yet.</p> : null}
        {bookmarks.map((bookmark) => (
          <div className="bookmark-item" key={bookmark.id}>
            <a href={bookmark.url} target="_blank" rel="noreferrer">
              {bookmark.title}
            </a>
            <button type="button" onClick={() => removeBookmarkEntry(bookmark.id)}>
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function WhiteboardMemoModal() {
  const storedMemo = useRoomContentStore((state) => state.content.whiteboardMemo);
  const storedDrawing = useRoomContentStore((state) => state.content.whiteboardDrawingDataUrl);
  const setWhiteboardMemo = useRoomContentStore((state) => state.setWhiteboardMemo);
  const setWhiteboardDrawing = useRoomContentStore((state) => state.setWhiteboardDrawing);
  const [memo, setMemo] = useState(storedMemo);
  const [saved, setSaved] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }

    context.fillStyle = "#fffdf5";
    context.fillRect(0, 0, canvas.width, canvas.height);
    if (storedDrawing) {
      const image = new Image();
      image.addEventListener("load", () => {
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
      });
      image.src = storedDrawing;
    }
  }, [storedDrawing]);

  const handleSave = () => {
    setWhiteboardMemo(memo);
    const drawingDataUrl = canvasRef.current?.toDataURL("image/png") ?? null;
    setWhiteboardDrawing(drawingDataUrl);
    if (memo.trim()) {
      recordQuestEvent("CREATE_MEMO", 1, { id: "room-whiteboard" });
    }
    setSaved(true);
  };

  const drawAtPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    context.lineWidth = 5;
    context.lineCap = "round";
    context.strokeStyle = "#3f5f66";
    context.lineTo(x, y);
    context.stroke();
    context.beginPath();
    context.moveTo(x, y);
  };

  const clearBoard = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }

    context.fillStyle = "#fffdf5";
    context.fillRect(0, 0, canvas.width, canvas.height);
    setWhiteboardDrawing(null);
    setSaved(false);
  };

  return (
    <div className="room-panel">
      <canvas
        ref={canvasRef}
        className="whiteboard-canvas"
        width={640}
        height={360}
        onPointerDown={(event) => {
          drawingRef.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          const context = event.currentTarget.getContext("2d");
          context?.beginPath();
          drawAtPointer(event);
        }}
        onPointerMove={(event) => {
          if (drawingRef.current) {
            drawAtPointer(event);
          }
        }}
        onPointerUp={(event) => {
          drawingRef.current = false;
          event.currentTarget.getContext("2d")?.beginPath();
        }}
        onPointerCancel={(event) => {
          drawingRef.current = false;
          event.currentTarget.getContext("2d")?.beginPath();
        }}
      />
      <textarea className="memo-field memo-field--small" value={memo} maxLength={280} onChange={(event) => setMemo(event.target.value)} />
      <button className="modal-action modal-action--secondary" type="button" onClick={clearBoard}>
        Clear drawing
      </button>
      <button className="modal-action" type="button" onClick={handleSave}>
        Save whiteboard
      </button>
      <p className="room-panel__status">{saved ? "Memo saved." : `${280 - memo.length} characters left.`}</p>
    </div>
  );
}

function BedSleepModal() {
  const sleepCount = useRoomContentStore((state) => state.content.sleepCount);
  const lastSleptAt = useRoomContentStore((state) => state.content.lastSleptAt);
  const sleep = useRoomContentStore((state) => state.sleep);

  return (
    <div className="room-panel">
      <div className="sleep-card">
        <strong>{sleepCount > 0 ? "Rested" : "Ready to rest"}</strong>
        <span>{lastSleptAt ? `Last sleep: ${new Date(lastSleptAt).toLocaleString()}` : "No naps recorded yet."}</span>
      </div>
      <button className="modal-action" type="button" onClick={() => sleep()}>
        Sleep
      </button>
    </div>
  );
}
