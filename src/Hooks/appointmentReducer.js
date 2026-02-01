/* Hooks/appointmentReducer.js */

export const initialAppointments = [
  {
    patientId: "PAT-8821",
    fullName: "John Doe",
    appointmentId: "APT001",
    status: "Confirmed",
  },
];

export function appointmentReducer(state, action) {
  switch (action.type) {
    case "BOOK_APPOINTMENT":
      return [...state, action.payload];

    case "UPDATE_STATUS":
      return state.map((app) =>
        app.appointmentId === action.payload.id 
          ? { ...app, status: action.payload.newStatus } 
          : app
      );

    case "DELETE_APPOINTMENT":
      return state.filter((app) => app.appointmentId !== action.payload);

    default:
      return state;
  }
}