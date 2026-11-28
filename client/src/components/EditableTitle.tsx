import { useState } from "react";
import { createPortal } from "react-dom";
import { Pencil } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import "../style/editable-title.css";

interface EditableTitleProps {
  value: string;
  onSave?: (value: string) => Promise<void>;
  className?: string;
}

const stopPropagation = (event: React.SyntheticEvent) => {
  event.stopPropagation();
};

export function EditableTitle({
  value,
  onSave,
  className,
}: Readonly<EditableTitleProps>) {
  const { role } = useAuth();
  const canEdit = role === "admin" && Boolean(onSave);
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openEditor = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDraft(value);
    setError(null);
    setIsOpen(true);
  };

  const closeEditor = () => {
    if (saving) return;
    setIsOpen(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const nextValue = draft.trim();
    if (!nextValue) {
      setError("Title can't be empty.");
      return;
    }

    if (!onSave) return;

    setSaving(true);
    setError(null);
    try {
      await onSave(nextValue);
      setIsOpen(false);
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : "Failed to save title. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <span className={`flex w-full items-center gap-2 ${className ?? ""}`}>
        <span className="min-w-0 flex-1">{value}</span>
        {canEdit && (
          <button
            type="button"
            className="editable-title__edit-btn"
            onClick={openEditor}
            onPointerDown={stopPropagation}
            title="Edit title"
            aria-label={`Edit title: ${value}`}
          >
            <Pencil size={13} />
          </button>
        )}
      </span>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4"
            onClick={stopPropagation}
            onMouseDown={(event) => {
              event.stopPropagation();
              if (event.target === event.currentTarget) closeEditor();
            }}
          >
            <form
              onSubmit={handleSubmit}
              onClick={stopPropagation}
              className="w-full max-w-md rounded-2xl border-2 border-yellow-light bg-[#faf3d1] p-6 shadow-[10px_10px] shadow-yellow-medium"
            >
              <h2 className="m-0 mb-4 text-xl font-bold text-blue-medium">
                Edit event title
              </h2>

              <label
                htmlFor="editable-title-input"
                className="text-sm font-bold text-blue-medium"
              >
                Title
              </label>
              <input
                id="editable-title-input"
                type="text"
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setError(null);
                }}
                maxLength={120}
                autoFocus
                className="mt-1 w-full border-2 border-t-0 border-l-0 border-r-0 border-b-yellow-dark bg-transparent py-2 outline-none"
              />

              {error && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="mt-6 flex items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={saving}
                  className="w-auto! cursor-pointer text-blue-medium underline-offset-4 hover:underline disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="button w-auto! disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </>
  );
}
