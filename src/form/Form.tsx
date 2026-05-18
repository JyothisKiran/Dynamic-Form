import { useState } from "react";
import apiMock from "../constants/apiMock.json";
import { saveSubmission } from "../storage/indexedDB";

export interface FieldProps{
    id: string;
    label: string;
    type: string;
    value?: string | string[];  
    options?: string[];
    validation?: {
        required?: boolean;
        minLength?: number;
        maxLength?: number;
        min?: number;
        max?: number;
        pattern?: string;
    }
}

export interface FormSchema {
    title?: string;
    subtitle?: string;
    fields: FieldProps[];
}

interface FormProps {
  schema?: FormSchema
  editable?: boolean;
  formId?: string;
  onSubmitSuccess?: () => void;
  showHomeButton?: boolean;
}

const Form: React.FC<FormProps> = ({ schema, editable=true, formId, onSubmitSuccess, showHomeButton = false }) => {
  const formTitle = schema?.title ?? apiMock.title ?? 'Interactive sample form';
  const formSubtitle = schema?.subtitle ?? apiMock.subtitle ?? '';
  const fields = schema?.fields?.length ? schema.fields : apiMock.fields;

  const initializeFormData = (fields?: FieldProps[]) =>
    Object.fromEntries(
      fields && fields.length > 0 ? fields.map(
        (item: FieldProps) => [item.label, item.value ?? ""]
      ) : []
    );

  const [formData, setFormData] = useState<Record<string, string | string[]>>(
    initializeFormData(fields)
  );

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleInputChange = (fieldKey:string, value: any) => {
    setFormData((prev) => ({...prev, [fieldKey]: value}))
    setFormErrors((prev) => ({...prev, [fieldKey]: ""}))
  }

  const renderField = (data: FieldProps[]) => {
    
    return data?.map((item: FieldProps) => {
      const value = formData[item.label] ?? "";
      
      switch(item.type){
          case 'text':
                return (
                <div  key={item.id} className="flex flex-col">
                <label className="text-left text-sm" htmlFor={item.id}>{item.label}</label>
                  <input className="border border-gray-400 rounded-md px-2 py-1" type="text" id={item.id} value={value} onChange={(e) => handleInputChange(item.label, e.target.value)} />
                  {formErrors[item.label] && <p className="text-red-500 text-xs text-left">{formErrors[item.label]}</p>}
                </div >
              )
            case 'number':
                return (
                <div  key={item.id} className="flex flex-col">
                <label className="text-left text-sm" htmlFor={item.id}>{item.label}</label>
                  <input className="border border-gray-400 rounded-md px-2 py-1" type="text" id={item.id} value={value} onChange={(e) => handleInputChange(item.label, e.target.value)} />
                  {formErrors[item.label] && <p className="text-red-500 text-xs text-left">{formErrors[item.label]}</p>}
                </div >
              )
            case 'email':
                return (
                <div  key={item.id} className="flex flex-col">
                <label className="text-left text-sm" htmlFor={item.id}>{item.label}</label>
                  <input className="border border-gray-400 rounded-md px-2 py-1" type="email" id={item.id} value={value} onChange={(e) => handleInputChange(item.label, e.target.value)} />
                  {formErrors[item.label] && <p className="text-red-500 text-xs text-left">{formErrors[item.label]}</p>}
                </div >
              )
            case 'textarea':
                return (
                <div  key={item.id} className="flex flex-col col-span-4">
                <label className="text-left text-sm" htmlFor={item.id}>{item.label}</label>
                  <textarea rows={4} className="border border-gray-400 rounded-md px-2 py-1" id={item.id} value={value} onChange={(e) => handleInputChange(item.label, e.target.value)} />
                  {formErrors[item.label] && <p className="text-red-500 text-xs text-left">{formErrors[item.label]}</p>}  
                </div >
              )
            case 'select':
                return (
                <div  key={item.id} className="flex flex-col">
                <label className="text-left text-sm" htmlFor={item.id}>{item.label}</label>
                  <select className="form-input form-select" id={item.id} value={value} onChange={(e) => handleInputChange(item.label, e.target.value)}>
                    <option value="">Select an option</option>
                    {item.options?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {formErrors[item.label] && <p className="text-red-500 text-xs text-left">{formErrors[item.label]}</p>}
                </div >
              )
            case 'multiselect':
                return (
                <div  key={item.id} className="flex flex-col">
                <label className="text-left text-sm" htmlFor={item.id}>{item.label}</label>
                  <select className="form-input form-multiselect" id={item.id} multiple value={value} onChange={(e) => handleInputChange(item.label, Array.from(e.target.selectedOptions, (option) => option.value))}>
                    {item.options?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {formErrors[item.label] && <p className="text-red-500 text-xs text-left">{formErrors[item.label]}</p>}
                </div >
              )
            case 'radio':
                return (
                <div  key={item.id} className="flex flex-col">
                <label className="text-left text-sm mb-2" htmlFor={item.id}>{item.label}</label>
                  {item.options?.map((option) => (
                    <div key={option} className="flex items-start gap-3 form-option">
                      <input
                        type="radio"
                        id={`${item.id}-${option}`}
                        name={item.id}
                        value={option}
                        checked={value === option}
                        onChange={(e) => {
                          handleInputChange(item.label, e.target.value);
                        }}
                        className="form-option-input"
                      />
                      <label htmlFor={`${item.id}-${option}`} className="form-option-label">{option}</label>
                    </div>
                  ))}
                  {formErrors[item.label] && <p className="text-red-500 text-xs text-left">{formErrors[item.label]}</p>}
                </div >
              )
            case 'checkbox':
                if (item.options && item.options.length > 0) {
                  // Multi-choice checkbox
                  return (
                    <div key={item.id} className="flex flex-col">
                      <label className="text-left text-sm mb-2" htmlFor={item.id}>{item.label}</label>
                      {item.options.map((option) => (
                        <div key={option} className="flex items-start gap-3 form-option">
                          <input
                            type="checkbox"
                            id={`${item.id}-${option}`}
                            checked={Array.isArray(value) && value.includes(option)}
                            onChange={(e) => {
                              const currentValue = Array.isArray(value) ? value : [];
                              if (e.target.checked) {
                                handleInputChange(item.label, [...currentValue, option]);
                              } else {
                                handleInputChange(item.label, currentValue.filter(v => v !== option));
                              }
                            }}
                            className="form-option-input w-2"
                          />
                          <label htmlFor={`${item.id}-${option}`} className="form-option-label">{option}</label>
                        </div>
                      ))}
                      {formErrors[item.label] && <p className="text-red-500 text-xs text-left">{formErrors[item.label]}</p>}
                    </div>
                  );
                } else {
                  // Single checkbox (boolean)
                  return (
                    <div key={item.id} className="flex flex-col">
                      <div className="flex items-center gap-3 form-checkbox-row">
                        <input
                          type="checkbox"
                          id={item.id}
                          checked={value === "true"}
                          onChange={(e) => handleInputChange(item.label, e.target.checked.toString())}
                          className="form-option-input"
                        />
                        <label className="form-option-label" htmlFor={item.id}>{item.label}</label>
                      </div>
                      {formErrors[item.label] && <p className="text-red-500 text-xs text-left">{formErrors[item.label]}</p>}
                    </div>
                  );
                }
            default:
                return null;
        }
    })
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    for (const [key, value] of Object.entries(formData)) {
      const field = fields.find((item: FieldProps) => item.label === key);
      if (!field) continue;

      if(Array.isArray(value)){
        if(value.length === 0 || value.some(v => v.trim() === "")){
          newErrors[key] = `Please select at least one option for ${field.label}.`;
        }
        if(field.validation?.required && value.length === 0){
          newErrors[key] = `Please select at least one option for ${field.label}.`;
        }
        continue;
      }

      // Check if empty
      else {
        if (value.trim() === "") {
          newErrors[key] = `${field.label} is required.`;
          continue;
        }

        // Type-specific validations
        switch (field.type) {
          case 'text':
            if (value.trim().length < 2) {
              newErrors[key] = `${field.label} must be at least 2 characters long.`;
            } else if (field.validation?.minLength && value.trim().length < field.validation.minLength) {
              newErrors[key] = `${field.label} must be at least ${field.validation.minLength} characters long.`;
            } else if (field.validation?.maxLength && value.trim().length > field.validation.maxLength) {
              newErrors[key] = `${field.label} must be no more than ${field.validation.maxLength} characters long.`;
            }
            break;
          case 'number': {
            const numValue = Number(value);
            if (isNaN(numValue)) {
              newErrors[key] = `${field.label} must be a valid number.`;
            } else if (numValue <= 0) {
              newErrors[key] = `${field.label} must be a positive number.`;
            } else if (field.validation?.min !== undefined && numValue < field.validation.min) {
              newErrors[key] = `${field.label} must be at least ${field.validation.min}.`;
            }
            break;
          }
          case 'email': {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
              newErrors[key] = `${field.label} must be a valid email address.`;
            }
            if (field.validation?.pattern) {
              const pattern = new RegExp(field.validation.pattern);
              if (!pattern.test(value)) {
                newErrors[key] = `${field.label} does not match the required format.`;
              }
            }
            break;
          }
          case 'textarea':
            if (value.trim().length < 10) {
              newErrors[key] = `${field.label} must be at least 10 characters long.`;
            } else if (field.validation?.maxLength && value.trim().length > field.validation.maxLength) {
              newErrors[key] = `${field.label} must be no more than ${field.validation.maxLength} characters long.`;
            }
            break;
          case 'select':
            if (value.trim() === "") {
              newErrors[key] = `Please select an option for ${field.label}.`;
            }
            break;
          case 'radio':
            if (value.trim() === "") {
              newErrors[key] = `Please select an option for ${field.label}.`;
            }
            break;
          case 'checkbox':
            if (Array.isArray(value)) {
              // Multi-choice checkbox validation
              if (field.validation?.required && value.length === 0) {
                newErrors[key] = `Please select at least one option for ${field.label}.`;
              }
            } else {
              // Single checkbox validation
              if (field.validation?.required && value !== "true") {
                newErrors[key] = `Please check the box for ${field.label}.`;
              }
            }
            break;
          default:
            break;
        }
      }
    }
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const downloadJson = () => {
    if (!validateForm()) return;
    const dataToDownload = {
      title: formTitle,
      subtitle: formSubtitle,
      fields: fields.map((item: FieldProps) => ({
        ...item,
        value: formData[item.label] ?? item.value
      }))
    };

    const blob = new Blob([JSON.stringify(dataToDownload, null, 2)], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'updated-form.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitForm = async () => {
    if (!validateForm()) return;

    if (formId) {
      try {        
        await saveSubmission(formId, formData);
        alert("Form submission saved successfully!");
        // Reset form after submission
        setFormData(initializeFormData(fields));
        onSubmitSuccess?.();
      } catch (error) {
        console.error("Failed to save submission:", error);
        alert("Failed to save submission. Please try again.");
      }
    } else {      
      downloadJson();
    }
  };

  const handleBackToHome = () => {
    window.location.href = "/";
  };

  return (
    <div className="page-panel form-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Form Preview</span>
          <h1>{formTitle}</h1>
          {formSubtitle && <p className="subtitle-text">{formSubtitle}</p>}
        </div>
        {showHomeButton && (
          <div className="page-header-actions">
            <button className="secondary-btn" onClick={handleBackToHome}>
              Back to Home
            </button>
          </div>
        )}
      </header>

      <section className="form-grid">
        {renderField(fields)}
      </section>

      {editable && (
        <div className="form-actions">
          <button className="primary-btn" onClick={handleSubmitForm}>
            {formId ? "Submit" : "Save & Download"}
          </button>
        </div>
      )}
    </div>
  );
};

export default Form;
