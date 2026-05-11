import { useEffect, useState } from "react";
import Form from "../form/Form";
import { listForms, deleteForm, type StoredForm } from "../storage/indexedDB";

const SavedForms = () => {
  const [savedForms, setSavedForms] = useState<StoredForm[]>([]);
  const [selectedForm, setSelectedForm] = useState<StoredForm | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSavedForms();
  }, []);

  const loadSavedForms = async () => {
    try {
      const forms = await listForms();
      setSavedForms(forms);
    } catch (error) {
      console.error("Failed to load saved forms:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteForm = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this form?")) {
      try {
        await deleteForm(id);
        setSavedForms(prev => prev.filter(form => form.id !== id));
        if (selectedForm?.id === id) {
          setSelectedForm(null);
        }
      } catch (error) {
        console.error("Failed to delete form:", error);
      }
    }
  };

  const handlePreviewForm = (form: StoredForm) => {
    setSelectedForm(form);
  };

  const handleBackToList = () => {
    setSelectedForm(null);
  };

  if (loading) {
    return (
      <div className="page-panel">
        <div className="text-center">Loading saved forms...</div>
      </div>
    );
  }

  if (selectedForm) {
    return (
      <div className="page-panel">
        <header className="page-header">
          <div>
            <button
              className="secondary-btn mb-4"
              onClick={handleBackToList}
            >
              ← Back to Saved Forms
            </button>
            <h1>{selectedForm.title}</h1>
            {selectedForm.subtitle && <p>{selectedForm.subtitle}</p>}
          </div>
        </header>

        <section className="preview-panel">
          <Form schema={selectedForm} />
        </section>
      </div>
    );
  }

  return (
    <div className="page-panel">
      <header className="page-header">
        <div>
          <span className="eyebrow">Saved Forms</span>
          <h1>Your Form Collection</h1>
          <p>View and manage all your saved forms. Click preview to see the form or delete to remove it.</p>
        </div>
      </header>

      {savedForms.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">No saved forms yet.</p>
          <button
            className="primary-btn"
            onClick={() => window.location.href = '/generator'}
          >
            Create Your First Form
          </button>
        </div>
      ) : (
        <section className="saved-forms-grid">
          {savedForms.map((form) => (
            <div key={form.id} className="saved-form-card">
              <div className="saved-form-content">
                <h3>{form.title}</h3>
                {form.subtitle && <p className="saved-form-subtitle">{form.subtitle}</p>}
                <div className="saved-form-meta">
                  <span className="text-xs text-gray-500">
                    {form.fields.length} field{form.fields.length !== 1 ? 's' : ''}
                  </span>
                  <span className="text-xs text-gray-500">
                    Saved {new Date(form.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="saved-form-actions">
                <button
                  className="small-button"
                  onClick={() => handlePreviewForm(form)}
                >
                  Preview
                </button>
                <button
                  className="small-button danger"
                  onClick={() => handleDeleteForm(form.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};

export default SavedForms;