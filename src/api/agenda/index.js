import defaultMethod from "api/index.js";

const queryString = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  );
  return query.toString();
};

const getAppointments = (params) =>
  defaultMethod({
    data: `?${queryString(params)}`,
    method: "get",
    endpoint: "ortho/appointments",
  });

const getAppointment = (id) =>
  defaultMethod({
    data: id,
    method: "get",
    endpoint: "ortho/appointments",
  });

const createAppointment = (data) =>
  defaultMethod({ data, method: "post", endpoint: "ortho/appointments" });

const updateAppointment = (id, data) =>
  defaultMethod({ data, method: "put", endpoint: "ortho/appointments", id });

const changeAppointmentStatus = (id, status) =>
  defaultMethod({
    data: { status },
    method: "patch",
    endpoint: `ortho/appointments/${id}/status`,
  });

const cancelAppointment = (id, reason) =>
  defaultMethod({
    data: reason ? { reason } : {},
    method: "post",
    endpoint: `ortho/appointments/${id}/cancel`,
  });

const rescheduleAppointment = (id, data) =>
  defaultMethod({
    data,
    method: "post",
    endpoint: `ortho/appointments/${id}/reschedule`,
  });

const getAvailabilitySlots = (params) =>
  defaultMethod({
    data: `?${queryString(params)}`,
    method: "get",
    endpoint: "ortho/availability/slots",
  });

export default {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  changeAppointmentStatus,
  cancelAppointment,
  rescheduleAppointment,
  getAvailabilitySlots,
};
