"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTextos } from "@/lib/i18n/textos";
import { BOTAO } from "@/components/design/botao";
import { AreaDaChave } from "./AreaDaChave";
import { Resposta, type TurnoDoTutor } from "./Resposta";
import { TEXTOS_TUTOR } from "./textos";
import {
  CONFIG_INICIAL,
  MODELOS_ANTHROPIC,
  apagarConfig,
  gravarConfig,
  hostDe,
  lerConfig,
  mascarar,
  type ConfigDoTutor,
} from "@/lib/tutor/chave";
import { sugestoesPara, type ContextoDoPeriodo } from "@/lib/tutor/contexto";
import { descreverErroAsync, responder, type MensagemDoTutor } from "@/lib/tutor/provedores";

let proximoId = 0;
const novoId = () => `t${++proximoId}`;

/**
 * O tutor do período: um botão no canto e um painel lateral.
 *
 * A anatomia segue a dos bons chats de produto (raciocínio que dobra, fontes
 * numeradas, parar, refazer, copiar), mas a linguagem é a do dossiê: serifa nos
 * títulos, âmbar nas citações, e a fonte citada sempre uma fonte do próprio
 * período. Fechar o painel não apaga a conversa; recarregar a página apaga.
 *
 * O painel é um `<dialog>` modal do navegador: é ele que segura o Tab dentro do
 * painel, tira a página de trás do leitor de tela e fecha no Escape.
 */
export function Tutor({ contexto }: { contexto: ContextoDoPeriodo }) {
  const t = useTextos(TEXTOS_TUTOR);
  const [aberto, setAberto] = useState(false);
  const [config, setConfig] = useState<ConfigDoTutor | null>(null);
  const [editandoChave, setEditandoChave] = useState(false);
  const [turnos, setTurnos] = useState<TurnoDoTutor[]>([]);
  const [rascunho, setRascunho] = useState("");
  const [aviso, setAviso] = useState("");
  const controle = useRef<AbortController | null>(null);
  const fio = useRef<HTMLDivElement>(null);
  const caixa = useRef<HTMLTextAreaElement>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const acionador = useRef<HTMLButtonElement>(null);
  const colado = useRef(true);
  const transmitindo = turnos.some((t) => t.estado === "transmitindo");

  function abrir() {
    const salva = lerConfig();
    setConfig(salva);
    setEditandoChave(!salva);
    setAberto(true);
  }

  const parar = useCallback(() => controle.current?.abort(), []);

  /*
   * `#tutor` na URL abre o painel na chegada. É o que o botão "Perguntar" do
   * cartão do mapa usa, e o que torna o tutor de um período compartilhável.
   */
  useEffect(() => {
    const verHash = () => {
      if (window.location.hash === "#tutor") abrir();
    };
    const t = setTimeout(verHash, 0);
    window.addEventListener("hashchange", verHash);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", verHash);
    };
  }, []);

  useEffect(() => {
    if (!aberto) return;
    if (!dialogo.current?.open) dialogo.current?.showModal();
    /* Na chave, o foco entra pelo título: o teclado do celular não cobre a explicação antes de ela ser lida. */
    (editandoChave ? titulo : caixa).current?.focus();
  }, [aberto, editandoChave]);

  /* Segue o texto que chega, a menos que a pessoa tenha subido para reler. */
  useEffect(() => {
    const el = fio.current;
    if (el && colado.current) el.scrollTop = el.scrollHeight;
  }, [turnos]);

  useEffect(() => () => controle.current?.abort(), []);

  async function perguntar(pergunta: string, historico: TurnoDoTutor[]) {
    if (!config || !pergunta.trim()) return;
    const pedido: TurnoDoTutor = { id: novoId(), papel: "user", texto: pergunta.trim(), estado: "ok" };
    const modelo =
      config.provedor === "anthropic"
        ? (MODELOS_ANTHROPIC.find((m) => m.id === config.modelo)?.nome ?? config.modelo)
        : config.modelo;
    const resposta: TurnoDoTutor = { id: novoId(), papel: "assistant", texto: "", estado: "transmitindo", modelo, idioma: t.idioma };
    const base = [...historico, pedido];
    setTurnos([...base, resposta]);
    setRascunho("");
    if (caixa.current) caixa.current.style.height = "";
    colado.current = true;
    setAviso(t("estadoRespondendo"));

    /*
     * O raciocínio devolvido fica preso às instruções que o geraram, e elas mudam
     * com o idioma: mandado de volta depois da troca, a API recusa a pergunta. A
     * resposta em outro idioma segue só como texto.
     */
    const mensagens: MensagemDoTutor[] = base
      .filter((m) => m.estado === "ok" && m.texto)
      .map((m) => ({ papel: m.papel, texto: m.texto, bruto: m.idioma === t.idioma ? m.bruto : undefined }));
    const ctrl = new AbortController();
    controle.current = ctrl;

    /* Os deltas chegam dezenas por segundo; a tela atualiza no máximo uma vez por quadro. */
    let texto = "";
    let raciocinio = "";
    let inicioRaciocinio = 0;
    let pensou: number | undefined;
    let quadro = 0;
    const atualizar = (fim?: Partial<TurnoDoTutor>) => {
      cancelAnimationFrame(quadro);
      const aplicar = () =>
        setTurnos((ts) =>
          ts.map((t) => (t.id === resposta.id ? { ...t, texto, raciocinio: raciocinio || undefined, pensou, ...fim } : t))
        );
      if (fim) aplicar();
      else quadro = requestAnimationFrame(aplicar);
    };

    try {
      let recusou = false;
      for await (const ev of responder(config, contexto, mensagens, ctrl.signal, t.idioma)) {
        if (ev.tipo === "raciocinio") {
          if (!inicioRaciocinio) inicioRaciocinio = performance.now();
          raciocinio += ev.delta;
        } else if (ev.tipo === "texto") {
          if (inicioRaciocinio && pensou === undefined)
            pensou = Math.max(1, Math.round((performance.now() - inicioRaciocinio) / 1000));
          texto += ev.delta;
        } else if (ev.tipo === "recusa") recusou = true;
        else if (ev.tipo === "fim") {
          atualizar({ estado: recusou ? "recusa" : "ok", bruto: ev.bruto });
          setAviso(t("respostaPronta"));
          continue;
        }
        atualizar();
      }
    } catch (e) {
      const interrompido = ctrl.signal.aborted;
      atualizar(interrompido ? { estado: "interrompido" } : { estado: "erro", erro: await descreverErroAsync(e, t.idioma) });
      setAviso(interrompido ? t("respostaInterrompida") : t("respostaFalhou"));
    } finally {
      if (controle.current === ctrl) controle.current = null;
    }
  }

  function refazer(id: string) {
    const i = turnos.findIndex((t) => t.id === id);
    const pergunta = turnos[i - 1];
    if (i < 1 || pergunta?.papel !== "user") return;
    void perguntar(pergunta.texto, turnos.slice(0, i - 1));
  }

  function salvarChave(c: ConfigDoTutor) {
    gravarConfig(c);
    setConfig(c);
    setEditandoChave(false);
  }

  function apagarChave() {
    apagarConfig();
    setConfig(null);
    setEditandoChave(true);
  }

  const sugestoes = sugestoesPara(contexto, t.idioma);

  return (
    <>
      {/* Fica montado com o painel aberto: é para ele que o foco volta. */}
      <button
        ref={acionador}
        type="button"
        onClick={abrir}
        aria-haspopup="dialog"
        className="controle fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-40 gap-2 rounded-lg border border-amber-500/50 bg-zinc-900/95 px-3 text-sm text-zinc-100 shadow-lg shadow-black/30 backdrop-blur transition-colors hover:border-amber-500"
      >
        <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-amber-500 font-serif text-sm text-zinc-950">
          ?
        </span>
        <span className="sm:hidden">{t("perguntarCurto")}</span>
        <span className="hidden sm:inline">{t("perguntarPeriodo")}</span>
      </button>

      <dialog
        ref={dialogo}
        aria-label={t("dialogoTutor", { rotulo: contexto.rotulo })}
        onClose={() => {
          setAberto(false);
          acionador.current?.focus({ preventScroll: true });
        }}
        /* O primeiro Escape interrompe a resposta; o seguinte fecha. */
        onCancel={(e) => {
          if (controle.current && !controle.current.signal.aborted) {
            e.preventDefault();
            controle.current.abort();
          }
        }}
        /* Só o fundo tem o próprio diálogo como alvo do clique. */
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="tutor-painel fixed inset-y-0 left-auto right-0 h-dvh max-h-none w-full max-w-none flex-col border-l border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl shadow-black/50 backdrop:bg-black/40 open:flex sm:w-[28rem]"
      >
        {aberto && (
          <>
          <header className="flex items-start gap-3 border-b border-zinc-800 px-5 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs tracking-widest text-amber-500">{t("tutor")}</p>
              <h2 ref={titulo} tabIndex={-1} className="font-serif text-xl leading-tight text-zinc-100 outline-none [text-wrap:balance]">
                {contexto.rotulo}
              </h2>
              <p className="mt-1 font-mono text-xs text-zinc-400">
                {contexto.pais} · {contexto.intervalo}
              </p>
            </div>
            {config && !editandoChave && (
              <button
                type="button"
                onClick={() => setEditandoChave(true)}
                title={t("tituloChave", { chave: mascarar(config.chave), host: hostDe(config) })}
                className={BOTAO}
              >
                <span className="hidden sm:inline">
                  {config.provedor === "anthropic" ? "Anthropic" : hostDe(config)} ·{" "}
                </span>
                {t("botaoChave")}
              </button>
            )}
            <button
              type="button"
              onClick={() => dialogo.current?.close()}
              aria-label={t("fecharTutor")}
              className={`${BOTAO} text-lg leading-none`}
            >
              ×
            </button>
          </header>

          {editandoChave ? (
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
              <AreaDaChave
                inicial={config ?? CONFIG_INICIAL}
                temSalva={!!config}
                onSalvar={salvarChave}
                onApagar={apagarChave}
                onCancelar={config ? () => setEditandoChave(false) : undefined}
              />
            </div>
          ) : (
            <>
              <div
                ref={fio}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  colado.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
                }}
                className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5"
              >
                {turnos.length === 0 ? (
                  <div>
                    <p className="font-serif text-2xl leading-tight text-zinc-100 [text-wrap:balance]">{t("aberturaTutor")}</p>
                    <p className="mt-2 text-sm text-zinc-400 [text-wrap:balance]">{t("aberturaFontes", { total: contexto.fontes.length })}</p>
                    <div className="mt-5 space-y-2">
                      {sugestoes.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => void perguntar(s, [])}
                          className="block min-h-11 w-full rounded-lg border border-zinc-700 px-3 py-2.5 text-left text-sm text-zinc-300 transition-colors hover:border-amber-500/40 hover:text-zinc-100"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  turnos.map((t) =>
                    t.papel === "user" ? (
                      <p
                        key={t.id}
                        className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-zinc-800/70 px-3.5 py-2 text-[15px] text-zinc-100"
                      >
                        {t.texto}
                      </p>
                    ) : (
                      <Resposta
                        key={t.id}
                        turno={t}
                        fontes={contexto.fontes}
                        onRefazer={transmitindo ? undefined : () => refazer(t.id)}
                      />
                    )
                  )
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!transmitindo) void perguntar(rascunho, turnos);
                }}
                className="border-t border-zinc-800 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3"
              >
                <div className="flex items-end gap-2 rounded-xl border border-zinc-700 bg-zinc-900 p-2 focus-within:border-amber-500/60">
                  <label htmlFor="tutor-pergunta" className="sr-only">
                    {t("suaPergunta")}
                  </label>
                  <textarea
                    id="tutor-pergunta"
                    ref={caixa}
                    rows={1}
                    value={rascunho}
                    onChange={(e) => {
                      setRascunho(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        if (!transmitindo) void perguntar(rascunho, turnos);
                      }
                    }}
                    placeholder={t("perguntaPlaceholder")}
                    className="max-h-40 min-h-[2.25rem] flex-1 resize-none bg-transparent px-1.5 py-1.5 text-base text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                  />
                  {transmitindo ? (
                    <button
                      type="button"
                      onClick={parar}
                      aria-label={t("pararResposta")}
                      className="controle aspect-square shrink-0 rounded-lg bg-zinc-700 text-zinc-100 hover:bg-zinc-600"
                    >
                      <span className="block h-3 w-3 rounded-sm bg-current" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!rascunho.trim()}
                      aria-label={t("enviarPergunta")}
                      className="controle aspect-square shrink-0 rounded-lg bg-amber-500 text-zinc-950 transition-opacity disabled:opacity-40"
                    >
                      ↑
                    </button>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 text-xs text-zinc-400">
                  {/* Atalho de teclado não diz nada a quem usa tela de toque. */}
                  <span className="hidden sm:inline">{t("atalhosTeclado")}</span>
                  <span className="sm:hidden" />
                  {turnos.length > 0 && !transmitindo && (
                    <button
                      type="button"
                      onClick={() => {
                        setTurnos([]);
                        /* O botão some com a conversa; o foco vai para onde se escreve a próxima. */
                        caixa.current?.focus();
                      }}
                      className={`${BOTAO} shrink-0`}
                    >
                      {t("novaConversa")}
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
          <p role="status" aria-live="polite" className="sr-only">
            {aviso}
          </p>
          </>
        )}
      </dialog>
    </>
  );
}
