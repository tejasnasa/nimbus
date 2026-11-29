import { afterEach, describe, expect, it } from "vitest";
import Spinner from "../src/components/Spinner";
import { cleanupDom, query, render } from "./testUtils";

afterEach(cleanupDom);

describe("Spinner", () => {
  it("is decorative by default", () => {
    const { container } = render(<Spinner />);
    const wrapper = query(container, "span");
    expect(wrapper.getAttribute("aria-hidden")).toBe("true");
    expect(wrapper.getAttribute("role")).toBeNull();
    expect(query(container, "svg").getAttribute("width")).toBe("16");
  });

  it("sizes the mark from the size prop", () => {
    const { container } = render(<Spinner size={28} />);
    expect(query(container, "svg").getAttribute("height")).toBe("28");
  });

  it("becomes a labelled status when given a label", () => {
    const { container } = render(<Spinner label="Saving" />);
    const wrapper = query(container, "span");
    expect(wrapper.getAttribute("role")).toBe("status");
    expect(wrapper.getAttribute("aria-hidden")).toBeNull();
    expect(wrapper.textContent).toBe("Saving");
  });

  it("falls back to a pulse under reduced motion", () => {
    const { container } = render(<Spinner />);
    expect(query(container, "svg").getAttribute("class")).toContain(
      "motion-reduce:animate-pulse",
    );
  });
});
