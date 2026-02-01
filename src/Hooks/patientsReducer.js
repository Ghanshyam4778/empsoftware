// patientReducer.js

export const initialPatients = [
  {
    id: "P-101",
    firstName: "John",
    lastName: "Doe",
    gender: "Male",
    age: "45",
    mobile: "9988776655",
    diagnosis: "Hypertension",
    patientStatus: "Active",
    department: "Cardiology",
    assignedDoctor: "Aristostle",
    paymentStatus: "Pending",
    billingAmount: "1500",
    createdDate: new Date().toLocaleDateString(),
    lastUpdatedDate: new Date().toLocaleDateString(),
    visits: [],
  },
];

export function patientReducer(state, action) {
  switch (action.type) {
    case "ADD_PATIENT":
      return [
        ...state,
        {
          ...action.payload,
          id: `P-${Date.now()}`,
          createdDate: new Date().toLocaleDateString(),
          lastUpdatedDate: new Date().toLocaleDateString(),
          visits: action.payload.visits || [],
        },
      ];

    case "UPDATE_PATIENT":
      return state.map((patient) =>
        patient.id === action.payload.id
          ? {
              ...action.payload,
              lastUpdatedDate: new Date().toLocaleDateString(),
            }
          : patient
      );

    case "DELETE_PATIENT":
      return state.filter((patient) => patient.id !== action.payload);

    case "ADD_VISIT":
      return state.map((patient) =>
        patient.id === action.payload.patientId
          ? {
              ...patient,
              visits: [...patient.visits, action.payload.visit],
              lastUpdatedDate: new Date().toLocaleDateString(),
            }
          : patient
      );

    default:
      return state;
  }
}
