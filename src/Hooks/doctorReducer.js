export const initialDoctors = [
  {
    id: 1,
    name: "Dr. Smith",
    email: "dr.smith@gmail.com",
    specialty: "Cardiology",
    licenseNumber: "LIC-123456789",
    experience: "10",
    hospitalName: "Cardiology Clinic",
    city: "Ahmedabad",
    biography: "Expert in cardiovascular health.",
  },
  {
    id: 2,
    name: "Dr. Sarah",
    email: "dr.sarah@gmail.com",
    specialty: "Pediatrics",
    licenseNumber: "LIC-987654321",
    experience: "8",
    hospitalName: "Children's Care",
    city: "Ahmedabad",
    biography: "Specialist in neonatal care.",
  },
];

export function doctorReducer(state, action) {
  switch (action.type) {
    case "ADD_DOCTOR":
      return [...state, { ...action.payload, id: Date.now() }];

    case "DELETE_DOCTOR":
      return state.filter((doc) => doc.id !== action.payload);

    case "UPDATE_DOCTOR":
      return state.map((doc) =>
        doc.id === action.payload.id ? action.payload : doc
      );

    default:
      return state;
  }
}
