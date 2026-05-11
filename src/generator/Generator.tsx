import { useEffect, useState } from "react";
import { Modal, type ModalDataProps } from "./Modal";
import type { FieldProps } from "../form/Form";
import { fieldDefaults } from "../config/fieldDefaults";
import Form from "../form/Form";
import { listForms, saveForm, deleteForm, type StoredForm } from "../storage/indexedDB";

const FormGenerator = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ showForm, setShowForm] = useState(false);
  const [modalData, setModalData] = useState<ModalDataProps>({
    id: "",
    title: "",
  });
  const [savedForms, setSavedForms] = useState<StoredForm[]>([]);
  const [selectedSavedForm, setSelectedSavedForm] = useState<StoredForm | null>(null);
  const [saveMessage, setSaveMessage] = useState("");

  const [schema, setSchema] = useState<{ title?: string; subtitle?: string; fields: FieldProps[] }>({
    title: '',
    subtitle: '',
    fields: [],
  });

  useEffect(() => {
    const loadSaved = async () => {
      const forms = await listForms();
      setSavedForms(forms);
    };

    loadSaved();
  }, []);

  const loadSavedForms = async () => {
    const forms = await listForms();
    setSavedForms(forms);
  };

  const handleSaveSchema = async () => {
    if (!schema.fields.length) {
      setSaveMessage("Add at least one field before saving a form.");
      return;
    }

    const id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `form-${Date.now()}`;

    await saveForm({
      id,
      title: schema.title || "Untitled Form",
      subtitle: schema.subtitle,
      fields: schema.fields,
    });

    setSaveMessage("Form saved successfully.");
    loadSavedForms();
  };

  const handleSelectSavedForm = (form: StoredForm) => {
    setSelectedSavedForm(form);
    setSaveMessage("");
  };

  const handleDeleteSavedForm = async (id: string) => {
    await deleteForm(id);
    setSelectedSavedForm((current) => (current?.id === id ? null : current));
    loadSavedForms();
  };


  const fieldtypes = [
    { id: "text", label: "Text" },
    { id: "number", label: "Number" },
    { id: "select", label: "Select" },
    { id: "multiselect", label: "Multi Select" },
    { id: "radio", label: "Radio" },
    { id: "checkbox", label: "Checkbox" },
    { id: "textarea", label: "Textarea" },
    { id: "email", label: "Email" },
  ];

  const handleCardClick = (field: any) => {
    setIsModalOpen(true);
    setModalData({
      title: `Add ${field.label} Field`,
      id: field.id,
    });
  };

  const handleAddField = (field: FieldProps) => {
    console.log("Adding field:", field);
    setSchema((prev) => ({
      ...prev,
      fields: [...prev.fields, field],
    }));
  };

  return (
    <div className="page-panel generator-page">
      <Modal
        key={modalData.id}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        modalData={modalData}
        initalState={
          fieldDefaults[modalData.id as keyof typeof fieldDefaults] || {}
        }
        onSubmit={handleAddField}
      />

      <header className="page-header">
        <div>
          <span className="eyebrow">Form Generator</span>
          <h1>Build your form visually</h1>
          <p>Select a field type to add it to your schema, then preview the generated form instantly.</p>
        </div>
      </header>

      <div className="form-row">
        <label className="text-left text-sm mb-2" htmlFor="form-title">Form title</label>
        <input
          id="form-title"
          type="text"
          className="form-input"
          value={schema.title ?? ''}
          onChange={(e) => setSchema((prev) => ({ ...prev, title: e.target.value }))}
          placeholder="Enter a title for this form"
        />
      </div>

      <div className="form-row">
        <label className="text-left text-sm mb-2" htmlFor="form-subtitle">Form subtitle</label>
        <input
          id="form-subtitle"
          type="text"
          className="form-input"
          value={schema.subtitle ?? ''}
          onChange={(e) => setSchema((prev) => ({ ...prev, subtitle: e.target.value }))}
          placeholder="Enter a subtitle or description"
        />
      </div>

      <section className="feature-grid generator-grid">
        {fieldtypes.map((field) => (
          <button
            key={field.id}
            type="button"
            className="field-card"
            onClick={() => handleCardClick(field)}
          >
            {field.label}
          </button>
        ))}
      </section>

      <section className="schema-preview">
        <h2>Form schema</h2>
        {schema?.fields?.length > 0 ? <pre>{JSON.stringify(schema, null, 2)}</pre> : <p>No fields added yet.</p>}
      </section>

      <div className="form-actions">
        {schema?.fields?.length > 0 && (
          <>
            <button className="button-style" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Hide Form Preview' : 'Show Form Preview'}
            </button>
            <button className="button-style" onClick={handleSaveSchema}>
              Save Form
            </button>
          </>
        )}
      </div>

      {saveMessage && <p className="text-sm text-green-700 mt-2">{saveMessage}</p>}

      {showForm && (
        <section className="preview-panel">
          <h2 className="preview-title">Generated Form Preview</h2>
          <Form schema={schema} />
        </section>
      )}

      <section className="saved-forms-panel">
        <h2>Saved Forms</h2>
        {savedForms.length > 0 ? (
          <div className="saved-forms-list">
            {savedForms.map((form) => (
              <div key={form.id} className="saved-form-card">
                <div>
                  <strong>{form.title}</strong>
                  <p className="text-xs text-gray-600">{form.subtitle}</p>
                  <p className="text-xs text-gray-500">Saved {new Date(form.createdAt).toLocaleString()}</p>
                </div>
                <div className="saved-form-actions">
                  <button className="small-button" onClick={() => handleSelectSavedForm(form)}>
                    Preview
                  </button>
                  <button className="small-button danger" onClick={() => handleDeleteSavedForm(form.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No saved forms yet. Save your current generated form to start a collection.</p>
        )}
      </section>

      {selectedSavedForm && (
        <section className="preview-panel">
          <h2 className="preview-title">Saved Form Preview</h2>
          <Form schema={selectedSavedForm} />
        </section>
      )}
    </div>
  )
};

export default FormGenerator;
