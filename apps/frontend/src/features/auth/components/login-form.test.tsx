import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LoginForm } from "@/src/features/auth/components/login-form";

const mutateLogin = vi.fn();
const mutateMe = vi.fn();
const setSession = vi.fn();
const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => ({ get: () => "/" }),
}));

vi.mock("@/src/features/auth/context/use-auth", () => ({
  useAuth: () => ({ setSession }),
}));

vi.mock("@/src/features/auth/service/auth-service", () => ({
  login: (...args: unknown[]) => mutateLogin(...args),
  me: (...args: unknown[]) => mutateMe(...args),
}));

describe("LoginForm", () => {
  it("logs in and stores session", async () => {
    mutateLogin.mockResolvedValue({
      accessToken: "token",
      tokenType: "Bearer",
      expiresIn: "1h",
    });
    mutateMe.mockResolvedValue({ id: "u1", username: "admin" });

    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <LoginForm />
      </QueryClientProvider>,
    );

    fireEvent.change(screen.getByPlaceholderText("admin"), {
      target: { value: "admin" },
    });
    fireEvent.change(screen.getByPlaceholderText("******"), {
      target: { value: "admin123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => {
      expect(setSession).toHaveBeenCalledWith("token", {
        id: "u1",
        username: "admin",
      });
    });
  });
});

