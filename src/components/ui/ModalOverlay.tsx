import { PianoGame } from "./PianoGame";
import { useEditorStore } from "../../editor/editorStore";
import { useAdminLayoutStore } from "../../store/adminLayoutStore";
import { GameSettings } from "../../ui/GameSettings";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type PointerEvent } from "react";
import { getHotspotsForScene, hotspots } from "../../data/hotspots";
import { recordQuestEvent } from "../../game/questStore";
import { useGalleryContentStore } from "../../store/galleryContentStore";
import { useGameStore } from "../../store/gameStore";
import { useTownProgressStore } from "../../game/townProgressStore";
import {
  UNCATEGORIZED_BOOKMARK_GROUP_ID,
  useRoomContentStore,
  type RoomBookmarkGroup,
} from "../../store/roomContentStore";
import { TicTacToeGame } from "./TicTacToeGame";
import { NpcDialogueModal } from "../../ui/NpcDialogueModal";
import { StickerAlbum } from "../../ui/StickerAlbum";
import { DailyMailModal } from "../../ui/DailyMailModal";
import { NoticeBoardModal } from "../../ui/NoticeBoardModal";
import { SkyCourierGame } from "./SkyCourierGame";
import { TownServiceModal } from "../../ui/TownServiceModal";
import { TownPassport } from "../../ui/TownPassport";
import type { TownServiceId } from "../../data/townServices";

export function ModalOverlay() {
  const activeModalId = useGameStore((state) => state.activeModalId);
  const closeModal = useGameStore((state) => state.closeModal);
  const scene = useGameStore(state => state.activeScene);
  const objects = useEditorStore(state => state.objects);
  const overrides = useAdminLayoutStore(state => state.content.overrides);
  const hotspot = getHotspotsForScene(scene, overrides, objects).find((item) => item.id === activeModalId) ?? hotspots.find(item => item.id === activeModalId);

  if (activeModalId === "settings") return <GameSettings />;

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
      <section className={`modal-card${hotspot.modal.variant === "skyCourier" ? " modal-card--sky-courier" : hotspot.modal.variant === "piano" ? " modal-card--piano" : ""}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="modal-close" type="button" aria-label="Close modal" onClick={closeModal}>
          x
        </button>
        <p className="modal-kicker">{hotspot.label}</p>
        <h1 id="modal-title">{hotspot.modal.title}</h1>
        {!isFeatureModalVariant(hotspot.modal.variant) ? <p>{hotspot.modal.body}</p> : null}
        {hotspot.modal.variant === "ticTacToe" ? <TicTacToeGame resetLabel={hotspot.modal.actionLabel ?? "Reset"} /> : null}
        {hotspot.modal.variant === "gallery" ? <GalleryModal /> : null}
        {hotspot.modal.variant === "piano" ? <PianoGame key={hotspot.id} /> : null}
        {hotspot.modal.variant === "skyCourier" ? <SkyCourierGame /> : null}
        <FeatureModalContent hotspotId={hotspot.id} serviceId={hotspot.serviceId} variant={hotspot.modal.variant} />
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
  return variant === "ticTacToe" || variant === "gallery" || variant === "skyCourier" || isRoomModalVariant(variant) || isFeatureModalVariant(variant);
}

function isFeatureModalVariant(variant?: string) {
  return variant === "animal" || variant === "stickerAlbum" || variant === "dailyMail" || variant === "dailyQuote" || variant === "townService" || variant === "townPassport" || variant === "concertVisit";
}

function FeatureModalContent({ hotspotId, serviceId, variant }: { hotspotId: string; serviceId?: TownServiceId; variant?: string }) {
  if (variant === "animal") return <NpcDialogueModal npcId={hotspotId} />;
  if (variant === "stickerAlbum") return <StickerAlbum />;
  if (variant === "dailyMail") return <DailyMailModal />;
  if (variant === "dailyQuote") return <NoticeBoardModal />;
  if (variant === "townService") return <TownServiceModal hotspotId={hotspotId} serviceId={serviceId} />;
  if (variant === "townPassport") return <TownPassport />;
  if (variant === "concertVisit") return <ConcertVisitModal hotspotId={hotspotId} />;
  return null;
}

function isRoomModalVariant(variant?: string) {
  return variant === "photoFrame" || variant === "wallFrame" || variant === "computerBookmarks" || variant === "whiteboardMemo" || variant === "bedSleep";
}

function ConcertVisitModal({ hotspotId }: { hotspotId: string }) {
  const concert = useTownProgressStore(state => state.concert);
  const visitHouse = useTownProgressStore(state => state.visitHouse);
  const closeModal = useGameStore(state => state.closeModal);
  const houseColor = hotspotId === 'red-house-door' ? 'red' : hotspotId === 'blue-house-door' ? 'blue' : 'yellow';
  const colorLabel = houseColor === 'red' ? 'Red' : houseColor === 'blue' ? 'Blue' : 'Yellow';
  const alreadyVisited = houseColor === 'red' ? concert.visitedRedHouse : houseColor === 'blue' ? concert.visitedBlueHouse : concert.visitedYellowHouse;
  const concertActive = concert.stage !== 'available';

  const responses: Record<string, string> = {
    red: "A warm voice from behind the door: \"We haven't had a street concert in ages! We'll be out front when the music starts.\"",
    blue: "A cheerful voice answers: \"A piano concert on the street? Oh, how lovely. We'll definitely be there!\"",
    yellow: "A sunny voice replies: \"What a wonderful idea! We'll bring some chairs and enjoy the music from outside.\"",
  };

  const knock = () => {
    visitHouse(houseColor as 'red' | 'blue' | 'yellow');
    closeModal();
  };

  if (!concertActive) {
    return (
      <div>
        <p>A quiet neighbourhood house. Talk to the Business Man to start Chapter 4 first.</p>
        <button className="modal-action modal-action--secondary" type="button" onClick={closeModal}>
          Close
        </button>
      </div>
    );
  }

  if (alreadyVisited) {
    return (
      <div>
        <p className="feature-feedback feature-feedback--heart">
          Already invited! The {colorLabel} House family is looking forward to the concert. Head to the street piano when you're ready.
        </p>
        <button className="modal-action" type="button" onClick={closeModal}>
          Got it!
        </button>
      </div>
    );
  }

  return (
    <div>
      <p>You knock on the {colorLabel} House door…</p>
      <p>{responses[houseColor]}</p>
      <button className="modal-action" type="button" onClick={knock}>
        Invite the {colorLabel} House family
      </button>
    </div>
  );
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
  const bookmarkGroups = useRoomContentStore((state) => state.content.bookmarkGroups);
  const createBookmarkGroupEntry = useRoomContentStore((state) => state.createBookmarkGroupEntry);
  const renameBookmarkGroupEntry = useRoomContentStore((state) => state.renameBookmarkGroupEntry);
  const deleteBookmarkGroupEntry = useRoomContentStore((state) => state.deleteBookmarkGroupEntry);
  const addBookmarkEntry = useRoomContentStore((state) => state.addBookmarkEntry);
  const removeBookmarkEntry = useRoomContentStore((state) => state.removeBookmarkEntry);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [groupId, setGroupId] = useState(UNCATEGORIZED_BOOKMARK_GROUP_ID);
  const [newGroupName, setNewGroupName] = useState("");
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupName, setEditingGroupName] = useState("");
  const [error, setError] = useState("");
  const [groupError, setGroupError] = useState("");

  const visibleGroups: Array<RoomBookmarkGroup> = [
    { id: UNCATEGORIZED_BOOKMARK_GROUP_ID, name: "Uncategorized" },
    ...bookmarkGroups,
  ];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      addBookmarkEntry({ title, url, groupId });
      setTitle("");
      setUrl("");
    } catch {
      setError("Enter a full URL like https://example.com.");
    }
  };

  const handleCreateGroup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newGroupName.trim()) {
      setGroupError("Enter a group name.");
      return;
    }
    createBookmarkGroupEntry(newGroupName);
    setNewGroupName("");
    setGroupError("");
  };

  const handleRenameGroup = (event: FormEvent<HTMLFormElement>, customGroupId: string) => {
    event.preventDefault();
    if (!editingGroupName.trim()) {
      setGroupError("Enter a group name.");
      return;
    }
    renameBookmarkGroupEntry(customGroupId, editingGroupName);
    setEditingGroupId(null);
    setEditingGroupName("");
    setGroupError("");
  };

  return (
    <div className="room-panel">
      <form className="bookmark-group-manager" onSubmit={handleCreateGroup}>
        <input
          aria-label="New bookmark group name"
          value={newGroupName}
          placeholder="New group, e.g. AI"
          onChange={(event) => setNewGroupName(event.target.value)}
        />
        <button type="submit">Add group</button>
      </form>
      {groupError ? <p className="room-panel__error">{groupError}</p> : null}
      <form className="bookmark-form" onSubmit={handleSubmit}>
        <input value={title} placeholder="Title" onChange={(event) => setTitle(event.target.value)} />
        <input value={url} placeholder="https://example.com" onChange={(event) => setUrl(event.target.value)} />
        <select aria-label="Bookmark group" value={groupId} onChange={(event) => setGroupId(event.target.value)}>
          {visibleGroups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
        </select>
        <button className="modal-action" type="submit">
          Add bookmark
        </button>
      </form>
      {error ? <p className="room-panel__error">{error}</p> : null}
      <div className="bookmark-list">
        {bookmarks.length === 0 ? <p className="room-panel__empty">No bookmarks yet.</p> : null}
        {visibleGroups.map((group) => {
          const groupBookmarks = bookmarks.filter((bookmark) => bookmark.groupId === group.id);
          const isCustom = group.id !== UNCATEGORIZED_BOOKMARK_GROUP_ID;
          return (
            <section className="bookmark-group" key={group.id}>
              <div className="bookmark-group__heading">
                {editingGroupId === group.id ? (
                  <form onSubmit={(event) => handleRenameGroup(event, group.id)}>
                    <input
                      aria-label={`Rename ${group.name}`}
                      autoFocus
                      value={editingGroupName}
                      onChange={(event) => setEditingGroupName(event.target.value)}
                    />
                    <button type="submit">Save</button>
                    <button type="button" onClick={() => setEditingGroupId(null)}>Cancel</button>
                  </form>
                ) : <h2>{group.name}</h2>}
                {isCustom && editingGroupId !== group.id ? (
                  <div>
                    <button type="button" onClick={() => { setEditingGroupId(group.id); setEditingGroupName(group.name); }}>Rename</button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteBookmarkGroupEntry(group.id);
                        if (groupId === group.id) setGroupId(UNCATEGORIZED_BOOKMARK_GROUP_ID);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                ) : null}
              </div>
              {groupBookmarks.length === 0 ? <p className="bookmark-group__empty">No links in this group.</p> : null}
              {groupBookmarks.map((bookmark) => (
                <div className="bookmark-item" key={bookmark.id}>
                  <a href={bookmark.url} target="_blank" rel="noreferrer">{bookmark.title}</a>
                  <button type="button" onClick={() => removeBookmarkEntry(bookmark.id)}>Remove</button>
                </div>
              ))}
            </section>
          );
        })}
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

    context.fillStyle = "#ffffff";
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

    context.fillStyle = "#ffffff";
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

