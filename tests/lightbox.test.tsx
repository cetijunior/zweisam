import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { Lightbox } from "@/components/work/Lightbox";
import { site } from "./setup";

const items = ["a", "b", "c"].map((id) => ({ id, url: `/work/${id}.jpg`, width: 3, height: 2, alt: id }));

function Gallery() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <button onClick={() => setIndex(0)}>photo</button>
      <Lightbox items={items} index={index} onChange={setIndex} />
    </>
  );
}

test("the photo viewer keeps the keyboard where it is", () => {
  render(site(<Gallery />, "en"));
  const photo = screen.getByText("photo");
  photo.focus();
  fireEvent.click(photo);
  const close = screen.getByRole("button", { name: "Close" });
  const next = screen.getByRole("button", { name: "Next photo" });
  expect(document.activeElement).toBe(close);

  // Going to the next photo must not throw the focus back to "Close".
  next.focus();
  fireEvent.click(next);
  expect(screen.getByRole("dialog").textContent).toContain("02 of 03");
  expect(document.activeElement).toBe(next);

  // Tab goes round inside the viewer.
  fireEvent.keyDown(next, { key: "Tab" });
  expect(document.activeElement).toBe(close);
  fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
  expect(document.activeElement).toBe(next);

  fireEvent.keyDown(window, { key: "ArrowLeft" });
  expect(screen.getByRole("dialog").textContent).toContain("01 of 03");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(document.activeElement).toBe(photo);
});
