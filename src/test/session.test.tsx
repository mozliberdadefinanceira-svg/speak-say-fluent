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

    expect(screen.getByText("Hello")).toBeInTheDocument();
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
});
