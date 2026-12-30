import defaultMethod from "api/index.js";

const queryString = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  );
  return query.toString();
};

const getClinicalDocuments = (params = {}) => {
  const query = queryString(params);
  return defaultMethod({
    data: query ? `?${query}` : undefined,
    method: "get",
    endpoint: "ortho/clinical-documents",
  });
};

const getClinicalDocument = (id) =>
  defaultMethod({
    data: id,
    method: "get",
    endpoint: "ortho/clinical-documents",
  });

const createClinicalDocument = (formData) =>
  defaultMethod({
    data: formData,
    method: "post",
    endpoint: "ortho/clinical-documents",
  });

const uploadClinicalDocument = async ({
  file,
  patientId,
  encounterId = null,
  title,
  description = "",
  documentType = "tracking_image",
  metadata = null,
}) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("title", title || file.name);
  formData.append("document_type", documentType);

  if (patientId != null) {
    formData.append("patient_id", String(patientId));
  }
  if (encounterId != null) {
    formData.append("encounter_id", String(encounterId));
  }
  if (description) {
    formData.append("description", description);
  }
  if (metadata && typeof metadata === "object") {
    Object.entries(metadata).forEach(([key, value]) => {
      if (value != null) {
        formData.append(`metadata[${key}]`, String(value));
      }
    });
  }

  return createClinicalDocument(formData);
};

const getClinicalDocumentDownloadUrl = (id) =>
  defaultMethod({
    method: "get",
    endpoint: `ortho/clinical-documents/${id}/download`,
  });

const deleteClinicalDocument = (id) =>
  defaultMethod({
    method: "delete",
    endpoint: "ortho/clinical-documents",
    id,
  });

export default {
  getClinicalDocuments,
  getClinicalDocument,
  createClinicalDocument,
  uploadClinicalDocument,
  getClinicalDocumentDownloadUrl,
  deleteClinicalDocument,
};
