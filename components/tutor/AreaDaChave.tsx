"use client";

import { useState } from "react";
import {
  MODELOS_ANTHROPIC,
  PREDEFINIDOS_OPENAI,
  hostDe,
  problemaNaConfig,
  type ConfigDoTutor,
  type Provedor,
} from "@/lib/tutor/chave";
import { verificarChave } from "@/lib/tutor/provedores";
import { useTextos } from "@/lib/i18n/textos";
import { BOTAO, BOTAO_PRINCIPAL } from "@/components/design/botao";
import { TEXTOS_TUTOR, type ChaveTutor } from "./textos";

/** A nota de custo de cada modelo, por idioma (o número é o do preço, a vírgula muda). */
const NOTA_DO_MODELO: Record<string, ChaveTutor> = {
  "claude-opus-5-6": "notaOpus",
  "claude-sonnet-5-6": "notaSonnet",
  "claude-haiku-5-5": "notaHaiku",
};

interface Props {
  inicial: ConfigDoTutor;
  /** Já havia uma chave salva: mostra "Apagar" e permite voltar sem mudar. */
  temSalva: boolean;
  onSalvar: (c: ConfigDoTutor) => void;
  onApagar: () => void;
  onCancelar?: () => void;
}

/**
 * A área da chave: pequena, e só para isso.
 *
 * Diz em uma linha para onde a chave vai (o host do provedor, por extenso) e
 * que o atlas não a recebe. Verificar a chave lista os modelos, que não é
 * cobrado, em vez de gastar uma pergunta de teste.
 */
export function AreaDaChave({ inicial, temSalva, onSalvar, onApagar, onCancelar }: Props) {
  const t = useTextos(TEXTOS_TUTOR);
  const [c, setC] = useState<ConfigDoTutor>(inicial);
  const [estado, setEstado] = useState<{ tipo: "ocioso" | "verificando" | "erro"; msg?: string }>({
    tipo: "ocioso",
  });
  const mudar = (p: Partial<ConfigDoTutor>) => {
    setC((x) => ({ ...x, ...p }));
    setEstado({ tipo: "ocioso" });
  };
  const trocarProvedor = (provedor: Provedor) =>
    mudar({
      provedor,
      modelo: provedor === "anthropic" ? MODELOS_ANTHROPIC[0].id : "",
      chave: provedor === inicial.provedor ? inicial.chave : "",
    });
  const problema = problemaNaConfig(c, t.idioma);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    /* O botão não fica apagado sem dizer por quê: o clique responde o que falta. */
    if (problema) {
      setEstado({ tipo: "erro", msg: problema });
      return;
    }
    setEstado({ tipo: "verificando" });
    const erro = await verificarChave(c, t.idioma);
    if (erro) setEstado({ tipo: "erro", msg: erro });
    else onSalvar(c);
  }

  const campo =
    "min-h-11 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-base text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none";

  return (
    <form onSubmit={salvar} className="space-y-4" aria-label={t("formularioChave")}>
      <div>
        <h3 className="font-serif text-xl text-zinc-100">{t("suaChave")}</h3>
        <p className="mt-1 text-sm text-zinc-400">
          {t("explicacaoChave")}{" "}
          <span className="font-mono text-zinc-300">{hostDe(c)}</span>
          {t("explicacaoChaveFim")}
        </p>
      </div>

      {/* Rádios do navegador: as setas trocam e o Tab passa uma vez só. */}
      <fieldset className="grid grid-cols-2 gap-1 rounded-lg border border-zinc-700 p-1">
        <legend className="sr-only">{t("formatoApi")}</legend>
        {(
          [
            ["anthropic", "Anthropic"],
            ["openai", t("compativelOpenAI")],
          ] as const
        ).map(([v, rotulo]) => (
          <label
            key={v}
            className="controle relative cursor-pointer rounded-md px-2 text-center text-sm text-zinc-400 transition-colors hover:text-zinc-100 has-checked:bg-zinc-800 has-checked:text-zinc-100 has-focus-visible:outline-2 has-focus-visible:outline-amber-500"
          >
            <input
              type="radio"
              name="tutor-provedor"
              checked={c.provedor === v}
              onChange={() => trocarProvedor(v)}
              className="sr-only"
            />
            {rotulo}
          </label>
        ))}
      </fieldset>

      {c.provedor === "openai" && (
        <div className="space-y-2">
          <label htmlFor="tutor-base" className="block text-sm text-zinc-300">
            {t("enderecoApi")}
          </label>
          <input
            id="tutor-base"
            className={`${campo} font-mono sm:text-sm`}
            value={c.baseUrl}
            onChange={(e) => mudar({ baseUrl: e.target.value })}
            placeholder="https://api.openai.com/v1"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
          />
          <div className="flex flex-wrap gap-1.5">
            {PREDEFINIDOS_OPENAI.map((p) => (
              <button
                key={p.nome}
                type="button"
                onClick={() => mudar({ baseUrl: p.baseUrl })}
                aria-pressed={c.baseUrl === p.baseUrl}
                className={BOTAO}
              >
                {p.nome}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="tutor-chave" className="block text-sm text-zinc-300">
          {t("rotuloChave")}{" "}
          {c.provedor === "openai" && <span className="text-zinc-500">{t("chaveOpcionalLocal")}</span>}
        </label>
        <input
          id="tutor-chave"
          type="password"
          aria-describedby="tutor-chave-estado"
          className={`${campo} font-mono sm:text-sm`}
          value={c.chave}
          onChange={(e) => mudar({ chave: e.target.value })}
          placeholder={c.provedor === "anthropic" ? "sk-ant-…" : "sk-…"}
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="tutor-modelo" className="block text-sm text-zinc-300">
          {t("rotuloModelo")}
        </label>
        {c.provedor === "anthropic" ? (
          <>
          <select
            id="tutor-modelo"
            className={campo}
            value={c.modelo}
            onChange={(e) => mudar({ modelo: e.target.value })}
          >
            {MODELOS_ANTHROPIC.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome} · {NOTA_DO_MODELO[m.id] ? t(NOTA_DO_MODELO[m.id]) : m.nota}
              </option>
            ))}
          </select>
          <p className="text-xs text-zinc-500 [text-wrap:balance]">
            {t("custoPorPergunta")}
          </p>
          </>
        ) : (
          <input
            id="tutor-modelo"
            className={`${campo} font-mono sm:text-sm`}
            value={c.modelo}
            onChange={(e) => mudar({ modelo: e.target.value })}
            placeholder={t("modeloNoProvedor")}
            autoComplete="off"
            spellCheck={false}
          />
        )}
      </div>

      <label className="flex items-start gap-2 text-sm text-zinc-300">
        <input
          type="checkbox"
          className="mt-1 accent-amber-500"
          checked={c.lembrar}
          onChange={(e) => mudar({ lembrar: e.target.checked })}
        />
        <span>
          {t("lembrarNesteNavegador")}
          <span className="block text-xs text-zinc-500 [text-wrap:balance]">{t("lembrarAviso")}</span>
        </span>
      </label>

      <p id="tutor-chave-estado" role="status" aria-live="polite" className="min-h-5 text-sm">
        {estado.tipo === "erro" ? (
          <span className="text-rose-400">{estado.msg}</span>
        ) : estado.tipo === "verificando" ? (
          <span className="text-zinc-400">{t("conferindoChave", { host: hostDe(c) })}</span>
        ) : problema && c.chave ? (
          <span className="text-zinc-500">{problema}</span>
        ) : null}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={estado.tipo === "verificando"}
          className={BOTAO_PRINCIPAL}
        >
          {estado.tipo === "verificando" ? t("conferindo") : t("conferirEUsar")}
        </button>
        {onCancelar && (
          <button type="button" onClick={onCancelar} className={BOTAO}>
            {t("voltar")}
          </button>
        )}
        {temSalva && (
          <button type="button" onClick={onApagar} className="controle ml-auto rounded-lg px-3 text-sm text-rose-400 hover:text-rose-300">
            {t("apagarChave")}
          </button>
        )}
      </div>
    </form>
  );
}
