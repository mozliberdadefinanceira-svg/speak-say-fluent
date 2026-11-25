import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Session, lessonSteps, step } from "@/components/Session";
import type { Word } from "@/lib/content";

const word: Word = { id: "test-hello", en: "Hello", pt: "Olá" };

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("guided spoken lesson", () => {
  it("starts every expression with active English and Portuguese speaking, without a passive intro", () => {
    const steps = lessonSteps([word]);

    expect(steps[0]?.type).toBe("sayEn");
    expect(steps[1]?.type).toBe("sayPt");
    expect(steps).toHaveLength(4);
    expect(steps.some((item) => (item.type as string) === "intro")).toBe(false);
  });

  it("confirms what was said in English before asking for the spoken Portuguese meaning", () => {
    render(<Session initial={[step("sayEn", word), step("sayPt", word)]} onFinish={() => {}} />);

    expect(screen.getAllByText("Hello").length).toBeGreaterThan(0);
    expect(screen.getByText("Olá")).toBeInTheDocument();
    expect(screen.queryByText("Percebi, continuar")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Resposta escrita"), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    expect(screen.getByText("Muito bem!")).toBeInTheDocument();
    expect(screen.getByText("Você disse:")).toBeInTheDocument();
    expect(screen.getByText("“Hello”")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Agora o significado" }));

    expect(screen.getByText("Agora diz o significado:")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Resposta escrita"), { target: { value: "Olá" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    expect(screen.getByText("Muito bem!")).toBeInTheDocument();
    expect(screen.getByText("“Olá”")).toBeInTheDocument();
  });

  it("shows a bright language cue beside the response control", () => {
    render(<Session initial={[step("sayEn", word)]} onFinish={() => {}} />);

    expect(screen.getByRole("status")).toHaveTextContent("Fale em Inglês");
    expect(screen.getByRole("status")).toHaveTextContent("🇺🇸");
    expect(screen.getByText("Guia aproximado", { exact: false })).toBeInTheDocument();
    expect(screen.queryByText("Não consigo falar agora — saltar")).not.toBeInTheDocument();
  });

  it("keeps a teaching mistake on the same word without recording a failure", () => {
    render(<Session initial={[step("sayEn", word), step("sayPt", word)]} onFinish={() => {}} />);

    fireEvent.change(screen.getByLabelText("Resposta escrita"), { target: { value: "Goodbye" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    expect(screen.getByText("Quase lá!")).toBeInTheDocument();
    expect(screen.getByText("Sem pressa. Ouve outra vez e tenta de novo.")).toBeInTheDocument();
    expect(localStorage.getItem("nanolingo:v1")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(screen.getAllByText("Hello").length).toBeGreaterThan(0);
    expect(screen.queryByText("Agora diz o significado:")).not.toBeInTheDocument();
  });

  it("records a test mistake and advances only when the learner continues", () => {
    render(<Session initial={[step("listen", word), step("inverted", word)]} onFinish={() => {}} />);

    fireEvent.change(screen.getByLabelText("Resposta escrita"), { target: { value: "Boa noite" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.getByRole("button", { name: "Continuar" })).toBeInTheDocument();
    expect(localStorage.getItem("nanolingo:v1")).toContain('"status":"red"');

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(screen.getByText("Como se diz em inglês?")).toBeInTheDocument();
  });
});
