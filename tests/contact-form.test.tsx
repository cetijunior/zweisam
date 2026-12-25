import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { ContactForm } from "@/components/contact/ContactForm";
import { serviceLinks } from "@/lib/services";
import { messages, site, type Locale } from "./setup";

const open = vi.fn();
beforeEach(() => {
  open.mockClear();
  vi.stubGlobal("open", open);
  vi.stubGlobal("fetch", vi.fn(async () => new Response()));
});

test.each<Locale>(["de", "en"])("an inquiry survives when WhatsApp does not open (%s)", async (locale) => {
  const m = messages[locale].contact;
  render(site(<ContactForm services={serviceLinks(locale)} />, locale));
  const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
  fireEvent.change(field(m.name), { target: { value: "Mira & Tom" } });
  fireEvent.change(field(m.eventType), { target: { value: "gender-reveal-fotograf-berlin" } });
  fireEvent.change(field(m.message), { target: { value: "Tiergarten, 12 guests" } });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: m.sendWhatsapp }));

  const sent = decodeURIComponent(open.mock.calls[0][0]);
  expect(sent).toContain("Mira & Tom");
  expect(sent).toContain("Tiergarten, 12 guests");

  // The note takes the focus, and both ways out carry the same message.
  const note = screen.getByRole("status");
  expect(document.activeElement).toBe(note);
  const [whatsapp, email] = [...note.querySelectorAll("a")].map((a) => decodeURIComponent(a.href));
  expect(whatsapp).toBe(sent);
  expect(email).toContain("mailto:");
  expect(email).toContain("Tiergarten, 12 guests");

  // Opening an app is not sending: the note must say so and offer the text itself.
  expect(note.textContent).toContain(m.sentWhatsapp);
  expect(note.textContent).toContain(m.notOpened);
  const copy = vi.fn(async () => {});
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: copy } });
  fireEvent.click(screen.getByRole("button", { name: m.copy }));
  await screen.findByText(m.copied);
  expect(copy).toHaveBeenCalledWith(expect.stringContaining("Tiergarten, 12 guests"));

  fireEvent.click(screen.getByRole("button", { name: new RegExp(m.back) }));
  expect(screen.queryByRole("status")).toBeNull();
  expect(field(m.message).value).toBe("Tiergarten, 12 guests");
  expect(field(m.eventType).value).toBe("gender-reveal-fotograf-berlin");
  expect(field(m.message).closest("[hidden]")).toBeNull();
});
