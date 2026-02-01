export const initialStaff = [
  {
    "id": 1,
    "staffId": "STF-001",
    "name": "John Doe",
    "gender": "Male",
    "dateOfBirth": "1985-05-15",
    "bloodGroup": "O+",
    "email": "john@example.com",
    "phoneNumber": "+1-555-0199",
    "address": "123 Medical Plaza, Suite 400, Cityville",
    "role": "Physician",
    "department": "Cardiology",
    "specialization": "Interventional Cardiology",
    "licenseNumber": "MED-12345678",
    "joiningDate": "2023-01-10",
    "shiftTiming": "Day (08:00 - 16:00)",
    "status": "Active",
    "emergencyContact": {
      "name": "Jane Doe",
      "phoneNumber": "+1-555-0100"
    }
  }
];

export function staffReducer(state, action) {
  switch (action.type) {
    case "ADD_STAFF":
      return [...state, { ...action.payload, id: Date.now(), status: 'Active' }];
    case "UPDATE_STAFF":
      return state.map((s) => (s.id === action.payload.id ? action.payload : s));
    case "DELETE_STAFF":
      return state.filter((s) => s.id !== action.payload);
    default:
      return state;
  }
}