export const initialOrders = [
  {
    id: "ORD-7721",
    customer: "John Doe",
    date: "2026-01-20",
    total: "₹4,500",
    status: "Delivered",
    priority: "High",
  },
  {
    id: "ORD-8832",
    customer: "Jane Smith",
    date: "2026-01-19",
    total: "₹1,200",
    status: "Pending",
    priority: "Medium",
  },
];

export function orderReducer(state, action) {
  switch (action.type) {
    case "ADD_ORDER":
      return [action.payload, ...state];
    case "UPDATE_ORDER_STATUS":
      return state.map((order) =>
        order.id === action.payload.id
          ? { ...order, status: action.payload.status }
          : order,
      );
    case "DELETE_ORDER":
      return state.filter((order) => order.id !== action.payload);
    default:
      return state;
  }
}
