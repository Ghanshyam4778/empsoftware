/* productReducer.js */
export const initialProducts = [
  {
    id: 1,
    productName: "Digital Thermometer",
    sellingPrice: 24.99,
    productCategory: "Healthcare",
    stockQuantity: 120,
    sku: "SKU-8821",
  }
];

export function productReducer(state, action) {
  switch (action.type) {
    case "ADD_PRODUCT":
      return [...state, { ...action.payload, id: Date.now() }];
    case "UPDATE_PRODUCT":
      return state.map((item) =>
        item.id === action.payload.id ? action.payload : item
      );
    case "DELETE_PRODUCT":
      return state.filter((item) => item.id !== action.payload);
    default:
      return state;
  }
}