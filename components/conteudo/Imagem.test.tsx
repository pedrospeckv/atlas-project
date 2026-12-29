// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Imagem } from "./Imagem";

afterEach(cleanup);

it("troca a imagem que não chega pela descrição dela, e tenta de novo com outro endereço", () => {
  const { container, rerender } = render(<Imagem src="https://x.test/a.jpg" alt="Moeda de prata" />);
  fireEvent.error(container.querySelector("img")!);

  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByRole("img", { name: /^Moeda de prata \(/ })).toBeTruthy();

  rerender(<Imagem src="https://x.test/b.jpg" alt="Outra moeda" />);
  expect(container.querySelector("img")?.getAttribute("src")).toBe("https://x.test/b.jpg");
});
