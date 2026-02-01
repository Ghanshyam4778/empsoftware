export const initialServices = [
  {
    id: 1,
    serviceName: "CBC",
    serviceCategory: "Diagnostic",
    servicePrice: 25,
  },
];

export function serviceReducer(state, action) {
  switch (action.type) {
    case "ADD_SERVICE":
      return [...state, action.payload];

    case "UPDATE_SERVICE":
      return state.map((service) =>
        service.id === action.payload.id ? action.payload : service
      );

    case "DELETE_SERVICE":
      return state.filter((service) => service.id !== action.payload);

    default:
      return state;
  }
}