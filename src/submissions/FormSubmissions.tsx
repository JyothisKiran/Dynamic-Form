import { useEffect, useState } from "react";
import { getFormSubmissions, deleteSubmission, type FormSubmission, getForm, type StoredForm } from "../storage/indexedDB";

interface FormSubmissionsProps {
  formId: string;
  onBack: () => void;
}

const FormSubmissions = ({ formId, onBack }: FormSubmissionsProps) => {
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [form, setForm] = useState<StoredForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedSubmission, setExpandedSubmission] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [submissionsData, formData] = await Promise.all([
          getFormSubmissions(formId),
          getForm(formId),
        ]);
        
        setSubmissions(submissionsData.sort((a, b) => b.submittedAt - a.submittedAt));
        
        setForm(formData || null);
      } catch (error) {
        console.error("Failed to load submissions:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [formId]);

  const handleDeleteSubmission = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this submission?")) {
      try {
        await deleteSubmission(id);
        setSubmissions((prev) => prev.filter((sub) => sub.id !== id));
        if (expandedSubmission === id) {
          setExpandedSubmission(null);
        }
      } catch (error) {
        console.error("Failed to delete submission:", error);
      }
    }
  };

  const downloadSubmission = (submission: FormSubmission) => {
    const dataToDownload = {
      formTitle: form?.title,
      formSubtitle: form?.subtitle,
      submissionDate: new Date(submission.submittedAt).toISOString(),
      data: submission.data,
    };

    const blob = new Blob([JSON.stringify(dataToDownload, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `submission-${submission.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBackToHome = () => {
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="page-panel">
        <div className="text-center">Loading submissions...</div>
      </div>
    );
  }

  return (
    <div className="page-panel">
      <header className="page-header">
        <div>
          <span className="eyebrow">Form Submissions</span>
          <h1>{form?.title || "Untitled Form"}</h1>
          <p className="subtitle-text">
            {submissions.length} submission{submissions.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="page-header-actions">
          <button className="secondary-btn" onClick={onBack}>
            Go Back
          </button>
          <button className="secondary-btn" onClick={handleBackToHome}>
            Back to Home
          </button>
        </div>
      </header>

      <div className="submission-list">
        {submissions.length === 0 ? (
          <div className="empty-state">
            <p className="subtitle-text">No submissions yet.</p>
          </div>
        ) : (
          <div className="submission-stack">
            {submissions.map((submission) => (
              <div key={submission.id} className="submission-card">
                <button
                  type="button"
                  className="submission-card-header"
                  onClick={() =>
                    setExpandedSubmission(
                      expandedSubmission === submission.id ? null : submission.id
                    )
                  }
                >
                  <div>
                    <p className="submission-title">
                      {new Date(submission.submittedAt).toLocaleString()}
                    </p>
                    <p className="submission-meta">
                      Submission ID: {submission.id.substring(0, 8)}...
                    </p>
                  </div>
                  <span className="submission-toggle">
                    {expandedSubmission === submission.id ? "▼" : "▶"}
                  </span>
                </button>

                {expandedSubmission === submission.id && (
                  <div className="submission-card-body">
                    {form?.fields.map((field) => (
                      <div key={field.id} className="submission-field-row">
                        <label className="submission-field-label">
                          {field.label}
                        </label>
                        <p className="submission-field-value">
                          {Array.isArray(submission.data[field.label])
                            ? (submission.data[field.label] as string[]).join(", ")
                            : submission.data[field.label] || "(empty)"}
                        </p>
                      </div>
                    ))}

                    <div className="submission-actions">
                      <button
                        className="small-button"
                        onClick={() => downloadSubmission(submission)}
                      >
                        Download
                      </button>
                      <button
                        className="small-button danger"
                        onClick={() => handleDeleteSubmission(submission.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FormSubmissions;
