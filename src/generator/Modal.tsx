import React, { useCallback, useEffect, useState } from "react";
import { fieldDefaults } from "../config/fieldDefaults";

export interface ModalDataProps {
  id: string;
  title?: string;
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  initalState?: any;
  modalData: ModalDataProps;
  onSubmit?: (data: any) => void;
}

// Fallback UUID generator for non-secure contexts
const generateUUID = (): string => {
  try {
    return crypto.randomUUID();
  } catch {
    // Fallback for non-secure contexts (HTTP)
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
};


export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  modalData,
  onSubmit,
  initalState,
}) => {
  const [formState, setFormState] = useState(
    () =>
      initalState ||
      fieldDefaults[modalData.id as keyof typeof fieldDefaults] ||
      {},
  );

  const updateField = (key: string, value: any) => {
    setFormState((prev: any) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleModalClose = useCallback(() => {
    setFormState({});
    onClose();
  }, [onClose]);

  const handleSubmit = () => {
    const newField = {
      id: generateUUID(),
      type: modalData.id,
      label: formState.label,
      value: formState.value ?? "",
      validation: formState.validation ?? {},
      ...(formState.options?.length ? { options: formState.options } : {}),
    };

    onSubmit?.(newField);
    setFormState({});
    handleModalClose();
  };

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleModalClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, handleModalClose]);

  const updateValidation = (key: string, value: unknown) => {
    setFormState((prev: any) => ({
      ...prev,
      validation: {
        ...prev.validation,
        [key]: value,
      },
    }));
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div
        className="modal-panel bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
          onClick={handleModalClose}
        >
          &times;
        </button>
        {modalData && (
          <div className="flex flex-col gap-4 text-left">
            <div className="text-center font-bold text-xl">{modalData.title}</div>
            {/* Label */}
            <div>
              <label className="text-sm font-medium">Label</label>
              <input
                type="text"
                className="border w-full rounded px-2 py-1"
                value={formState.label || ""}
                onChange={(e) => updateField("label", e.target.value)}
              />
            </div>

            {/* Default Value */}
            {modalData.id !== "checkbox" && (
              <div>
                <label className="text-sm font-medium">Default Value</label>
                <input
                  type={modalData.id === "number" ? "number" : "text"}
                  className="border w-full rounded px-2 py-1"
                  value={formState.value || ""}
                  onChange={(e) => modalData.id=== "multiselect" ? updateField("value", [e.target.value]) : updateField("value", e.target.value)}
                />
              </div>
            )}

            {/* Required */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formState.validation?.required || false}
                onChange={(e) => updateValidation("required", e.target.checked)}
              />
              <label className="text-sm">Required</label>
            </div>

            {/* TEXT / TEXTAREA */}
            {(modalData.id === "text" || modalData.id === "textarea") && (
              <>
                <div>
                  <label className="text-sm">Min Length</label>
                  <input
                    type="number"
                    className="border w-full rounded px-2 py-1"
                    value={formState.validation?.minLength || ""}
                    onChange={(e) =>
                      updateValidation("minLength", Number(e.target.value))
                    }
                  />
                </div>

                <div>
                  <label className="text-sm">Max Length</label>
                  <input
                    type="number"
                    className="border w-full rounded px-2 py-1"
                    value={formState.validation?.maxLength || ""}
                    onChange={(e) =>
                      updateValidation("maxLength", Number(e.target.value))
                    }
                  />
                </div>
              </>
            )}

            {/* NUMBER */}
            {modalData.id === "number" && (
              <>
                <div>
                  <label className="text-sm">Minimum Value</label>
                  <input
                    type="number"
                    className="border w-full rounded px-2 py-1"
                    value={formState.validation?.min || ""}
                    onChange={(e) =>
                      updateValidation("min", Number(e.target.value))
                    }
                  />
                </div>

                <div>
                  <label className="text-sm">Maximum Value</label>
                  <input
                    type="number"
                    className="border w-full rounded px-2 py-1"
                    value={formState.validation?.max || ""}
                    onChange={(e) =>
                      updateValidation("max", Number(e.target.value))
                    }
                  />
                </div>
              </>
            )}

            {/* EMAIL */}
            {modalData.id === "email" && (
              <div>
                <label className="text-sm">Pattern (Regex)</label>
                <input
                  type="text"
                  className="border w-full rounded px-2 py-1"
                  value={formState.validation?.pattern || ""}
                  onChange={(e) => updateValidation("pattern", e.target.value)}
                />
              </div>
            )}

            {/* SELECT / RADIO / MULTISELECT */}
            {["select", "radio", "multiselect"].includes(modalData.id) && (
              <div>
                <label className="text-sm">Options (comma separated)</label>
                <input
                  type="text"
                  className="border w-full rounded px-2 py-1"
                  value={(formState.options || []).join(",")}
                  onChange={(e) =>
                    updateField(
                      "options",
                      e.target.value.split(",").map((opt) => opt.trim()),
                    )
                  }
                />
              </div>
            )}

            {/* CHECKBOX */}
            {modalData.id === "checkbox" && (
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formState.value === "true"}
                  onChange={(e) =>
                    updateField("value", e.target.checked ? "true" : "false")
                  }
                />
                <label className="text-sm">Default Checked</label>
              </div>
            )}
          </div>
        )}
        <div className="modal-actions flex gap-4 items-center justify-center">
          <button
            className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
            onClick={handleModalClose}
          >
            Cancel
          </button>
          <button
            className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
            onClick={handleSubmit}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};
