// config/fieldDefaults.ts

type FieldType = "text" | "number" | "email" | "select" | "radio" | "checkbox" | "textarea" | "multiselect";

type FieldDefault = {
  label: string;
  value: string | string[];
  validation: Record<string, unknown>;
  options?: string[];
};

export const fieldDefaults: Record<FieldType, FieldDefault> = {
  text: {
    label: "",
    value: "",
    validation: {
      required: false,
      minLength: 0,
      maxLength: 50,
    },
  },
  number: {
    label: "",
    value: "",
    validation: {
      required: false,
      min: 0,
    },
  },
  email: {
    label: "",
    value: "",
    validation: {
      required: false,
      pattern: "",
    },
  },
  textarea: {
    label: "",
    value: "",
    validation: {
      required: false,
      maxLength: 500,
    },
  },
  select: {
    label: "",
    value: "",
    validation: { required: false },
    options: [],
  },
  multiselect: {
    label: "",
    value: [],
    validation: { required: false },
    options: [],
  },
  radio: {
    label: "",
    value: "",
    validation: { required: false },
    options: [],
  },
  checkbox: {
    label: "",
    value: [],
    validation: { required: false },
    options: [],
  },
};