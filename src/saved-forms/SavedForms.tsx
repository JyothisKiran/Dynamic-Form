import { useEffect, useState } from "react";
import Form from "../form/Form";
import FormSubmissions from "../submissions/FormSubmissions";
import { listForms, deleteForm, type StoredForm, getFormSubmissions } from "../storage/indexedDB";

const SavedForms = () => {
  const [savedForms, setSavedForms] = useState<StoredForm[]>([]);
  const [selectedForm, setSelectedForm] = useState<StoredForm | null>(null);
  const [submissionCounts, setSubmissionCounts] = useState<Record<string, number>>({});
  const [viewSubmissions, setViewSubmissions] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const forms = await listForms();
        setSavedForms(forms);

        // Load submission counts for each form
        const counts: Record<string, number> = {};
        for (const form of forms) {
          const submissions = await getFormSubmissions(form.id);
          counts[form.id] = submissions.length;
        }
        setSubmissionCounts(counts);
      } catch (error) {
        console.error("Failed to load saved forms:", error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDeleteForm = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this form?")) {
      try {
        await deleteForm(id);
        setSavedForms(prev => prev.filter(form => form.id !== id));
        if (selectedForm?.id === id) {
          setSelectedForm(null);
          setViewSubmissions(false);
        }
        setSubmissionCounts(prev => {
          const newCounts = { ...prev };
          delete newCounts[id];
          return newCounts;
        });
      } catch (error) {
        console.error("Failed to delete form:", error);
      }
    }
  };

  const handlePreviewForm = (form: StoredForm) => {
    setSelectedForm(form);
    setViewSubmissions(false);
  };

  const handleViewSubmissions = (form: StoredForm) => {
    setSelectedForm(form);
    setViewSubmissions(true);
  };

  const handleBackToList = () => {
    setSelectedForm(null);
    setViewSubmissions(false);
  };

  const handleBackToHome = () => {
    window.location.href = "/";
  };

  const handleFormSubmitted = () => {
    if (selectedForm) {
      setSubmissionCounts(prev => ({
        ...prev,
        [selectedForm.id]: (prev[selectedForm.id] || 0) + 1,
      }));
    }

    handleBackToList();
  };

  if (loading) {
    return (
      <div className="page-panel">
        <div className="text-center">Loading saved forms...</div>
      </div>
    );
  }

  if (selectedForm && viewSubmissions) {
    return <FormSubmissions formId={selectedForm.id} onBack={handleBackToList} />;
  }

  if (selectedForm) {
    return (
      <div className="page-panel">
        <header className="page-header">
          <div className="page-header-actions">
            <button
              className="secondary-btn"
              onClick={handleBackToList}
            >
              Go Back
            </button>
            <button
              className="secondary-btn"
              onClick={handleBackToHome}
            >
              Back to Home
            </button>
          </div>
        </header>

        <section className="preview-panel">
          <Form
            schema={selectedForm}
            formId={selectedForm.id}
            onSubmitSuccess={handleFormSubmitted}
          />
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
          <p>View and manage all your saved forms. Click "Fill Out" to complete the form or "View Submissions" to see responses.</p>
        </div>
        <div className="page-header-actions">
          <button className="secondary-btn" onClick={handleBackToHome}>
            Back to Home
          </button>
        </div>
      </header>

      {savedForms.length === 0 ? (
        <div className="empty-state">
          <p className="subtitle-text mb-4">No saved forms yet.</p>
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
                <div className="saved-form-meta pt-2">
                  <span className="text-xs font-medium text-blue-600">
                    📊 {submissionCounts[form.id] || 0} submission{submissionCounts[form.id] !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
              <div className="saved-form-actions">
                <button
                  className="small-button"
                  onClick={() => handlePreviewForm(form)}
                >
                  Fill Out
                </button>
                <button
                  className="small-button"
                  onClick={() => handleViewSubmissions(form)}
                >
                  View Submissions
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
