import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CreateProductScreen } from "@/src/features/products/components/create-product-screen";

const createProductMock = vi.fn();
const upsertInventoryMock = vi.fn();

vi.mock("@/src/features/products/service/products-service", () => ({
  createProduct: (...args: unknown[]) => createProductMock(...args),
  upsertInventory: (...args: unknown[]) => upsertInventoryMock(...args),
}));

describe("CreateProductScreen", () => {
  it("creates product and inventory", async () => {
    createProductMock.mockResolvedValue({ id: "p1", name: "Producto" });
    upsertInventoryMock.mockResolvedValue({});

    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <CreateProductScreen />
      </QueryClientProvider>,
    );

    fireEvent.change(screen.getByLabelText("SKU"), {
      target: { value: "SKU-1" },
    });
    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Producto 1" },
    });
    fireEvent.change(screen.getByLabelText("Stock inicial"), {
      target: { value: "10" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Crear producto" }));

    await waitFor(() => {
      expect(createProductMock).toHaveBeenCalled();
      expect(upsertInventoryMock).toHaveBeenCalledWith("p1", 10, 0);
    });
  });
});

