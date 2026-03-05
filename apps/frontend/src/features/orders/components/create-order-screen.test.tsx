import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CreateOrderScreen } from "@/src/features/orders/components/create-order-screen";

const fetchProductsMock = vi.fn();
const getInventoryMock = vi.fn();
const createOrderMock = vi.fn();

vi.mock("@/src/features/products/service/products-service", () => ({
  fetchProducts: (...args: unknown[]) => fetchProductsMock(...args),
  getInventory: (...args: unknown[]) => getInventoryMock(...args),
}));

vi.mock("@/src/features/orders/service/orders-service", () => ({
  createOrder: (...args: unknown[]) => createOrderMock(...args),
}));

describe("CreateOrderScreen", () => {
  it("creates order after confirmation", async () => {
    fetchProductsMock.mockResolvedValue({
      data: [
        {
          id: "p1",
          sku: "SKU-1",
          name: "Producto 1",
          price: 10,
          createdAt: new Date().toISOString(),
        },
      ],
    });
    getInventoryMock.mockResolvedValue({ stockAvailable: 8 });
    createOrderMock.mockResolvedValue({
      id: "o1",
      status: "PENDING",
      items: [],
      createdAt: new Date().toISOString(),
    });

    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <CreateOrderScreen />
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByText("Producto 1")).toBeInTheDocument());
    fireEvent.change(screen.getAllByRole("spinbutton")[0], {
      target: { value: "2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar orden" }));
    fireEvent.click(screen.getByRole("button", { name: "Enviar orden" }));

    await waitFor(() => {
      expect(createOrderMock).toHaveBeenCalledWith({
        items: [{ productId: "p1", quantity: 2 }],
      });
    });
  });
});

