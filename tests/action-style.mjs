import assert from "node:assert/strict";

// Read the rendered control so local page rules cannot silently replace a variant.
export async function checkAction(target, kind) {
  await target.waitFor();
  await target.page().mouse.move(0, 0);
  const style = await target.evaluate(async (node) => {
    await Promise.allSettled(
      node
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished),
    );
    const css = getComputedStyle(node);
    return {
      fill: css.backgroundColor,
      gradient: css.backgroundImage,
      ink: css.color,
      edge: css.borderTopWidth,
      radius: css.borderRadius,
      size: node.classList.contains("ds-button--sm")
        ? "sm"
        : node.classList.contains("ds-button--lg")
          ? "lg"
          : "md",
      shadow: css.boxShadow,
      casing: css.textTransform,
      height: node.getBoundingClientRect().height,
      overflow: node.scrollWidth > node.clientWidth + 1,
    };
  });
  assert.ok(style.height >= 44, JSON.stringify(style));
  assert.equal(style.overflow, false, JSON.stringify(style));
  assert.equal(style.casing, "none");
  const [radius, height] = {
    sm: ["11px", 44],
    md: ["13px", 50],
    lg: ["15px", 58],
  }[style.size];
  assert.equal(style.radius, radius);
  assert.ok(style.height >= height, JSON.stringify(style));
  assert.equal(style.edge, "1px");
  const light = (rgb) => {
    const weights = [0.2126, 0.7152, 0.0722];
    return rgb.match(/\d+/g).reduce((sum, value, index) => {
      const v = Number(value) / 255;
      return (
        sum +
        weights[index] *
          (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  };
  const [dark, bright] = [light(style.ink), light(style.fill)].sort(
    (a, b) => a - b,
  );
  assert.ok((bright + 0.05) / (dark + 0.05) >= 4.5, JSON.stringify(style));
  if (kind === "primary") {
    assert.equal(style.fill, "rgb(255, 202, 74)");
    assert.equal(
      style.gradient,
      "linear-gradient(177deg, rgb(255, 226, 137), rgb(255, 202, 74) 74%)",
    );
    assert.match(style.shadow, /rgb\(200, 124, 36\) 0px 3px/);
    assert.equal(style.ink, "rgb(36, 24, 14)");
  } else {
    assert.equal(kind, "outline");
    const first =
      style.fill === "rgb(250, 250, 255)"
        ? "rgb(255, 255, 255)"
        : "rgb(42, 48, 80)";
    assert.ok(
      ["rgb(30, 35, 64)", "rgb(250, 250, 255)"].includes(style.fill),
      JSON.stringify(style),
    );
    assert.equal(
      style.gradient,
      "linear-gradient(175deg, " + first + ", " + style.fill + ")",
    );
  }
}

export async function checkSelection(group) {
  const selected = group.locator('button[aria-pressed="true"]');
  await selected.waitFor();
  assert.equal(await group.locator(".ds-button--primary").count(), 0);
  assert.equal(
    await selected.evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgb(71, 56, 125)",
  );
  assert.ok(
    await selected.evaluate(
      (el) => el.clientHeight >= 44 && el.scrollWidth <= el.clientWidth,
    ),
  );
}
