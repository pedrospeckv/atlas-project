// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Tutor } from "./Tutor";
import { responder, verificarChave } from "@/lib/tutor/provedores";
import { CONFIG_INICIAL, gravarConfig } from "@/lib/tutor/chave";
import { escolherIdioma } from "@/lib/i18n/idioma";

/* Nenhum teste fala com provedor: aqui se mede o painel. */
vi.mock("@/lib/tutor/provedores", () => ({
  responder: vi.fn(),
  verificarChave: vi.fn(),
  descreverErroAsync: vi.fn(async () => "sem rede"),
}));

const contexto = {
  pais: "Polônia",
  rotulo: "Segunda República",
  regime: "República",
  intervalo: "1918–1939",
  resumo: "",
  entidades: [],
  eventos: [],
  fontes: [],
  vizinhos: [],
} as unknown as Parameters<typeof Tutor>[0]["contexto"];

/* O jsdom não implementa diálogo modal; a contenção do foco é do navegador e é conferida nele. */
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.location.hash = "";
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});
afterEach(cleanup);

const acionador = () => screen.getByText("Perguntar sobre este período").closest("button")!;

it("abre como diálogo com nome, põe o foco dentro e o devolve ao botão ao fechar", async () => {
  render(<Tutor contexto={contexto} />);
  fireEvent.click(acionador());

  const painel = await screen.findByRole("dialog", { name: "Tutor: Segunda República" });
  expect(painel.contains(document.activeElement)).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: "Fechar o tutor" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(acionador());
});

it("`#tutor` na URL abre o painel na chegada", async () => {
  window.location.hash = "#tutor";
  render(<Tutor contexto={contexto} />);
  expect(await screen.findByRole("dialog")).toBeTruthy();
});

it("enviar sem chave diz o que falta, e não chama provedor nenhum", async () => {
  render(<Tutor contexto={contexto} />);
  fireEvent.click(acionador());
  fireEvent.click(await screen.findByRole("button", { name: "Conferir e usar" }));

  const campo = screen.getByLabelText(/^Chave/, { selector: "input" });
  const estado = document.getElementById(campo.getAttribute("aria-describedby")!)!;
  await waitFor(() => expect(estado.textContent).not.toBe(""));
  expect(verificarChave).not.toHaveBeenCalled();
  expect(responder).not.toHaveBeenCalled();
});

it("o raciocínio devolvido só volta para a API no idioma em que foi gerado", async () => {
  gravarConfig({ ...CONFIG_INICIAL, chave: "sk-ant-teste" });
  vi.mocked(responder).mockImplementation(async function* () {
    yield { tipo: "texto", delta: "Resposta." };
    yield { tipo: "fim", bruto: [{ type: "text", text: "Resposta." }] };
  });
  const { container } = render(<Tutor contexto={contexto} />);
  fireEvent.click(acionador());
  const enviar = async (texto: string, vez: number) => {
    const campo = await waitFor(() => container.querySelector<HTMLTextAreaElement>("#tutor-pergunta")!);
    fireEvent.change(campo, { target: { value: texto } });
    fireEvent.submit(campo.closest("form")!);
    await waitFor(() => expect(screen.getAllByText("Resposta.")).toHaveLength(vez));
    return vi.mocked(responder).mock.lastCall![2];
  };
  await enviar("Primeira?", 1);
  expect((await enviar("Segunda?", 2))[1].bruto).toBeTruthy();
  act(() => escolherIdioma("en"));
  const emIngles = await enviar("Third?", 3);
  expect(emIngles.map((m) => m.texto)).toEqual(["Primeira?", "Resposta.", "Segunda?", "Resposta.", "Third?"]);
  expect(emIngles.some((m) => m.bruto)).toBe(false);
  act(() => escolherIdioma("pt"));
});
