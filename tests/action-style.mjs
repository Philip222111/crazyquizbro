import assert from "node:assert/strict";

// Read the rendered control so local page rules cannot silently replace a variant.
export async function checkAction(target, kind) {
  await target.waitFor();
  await target.page().mouse.move(0, 0);
  const style = await target.evaluate(async (node) => {
    await Promise.allSettled(node.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished));
    const css = getComputedStyle(node);
    return {
      fill: css.backgroundColor,
      gradient: css.backgroundImage,
      ink: css.color,
      edge: css.borderTopWidth,
      radius: css.borderRadius,
      casing: css.textTransform,
      height: node.getBoundingClientRect().height,
      overflow: node.scrollWidth > node.clientWidth + 1,
    };
  });
  assert.ok(style.height >= 44, JSON.stringify(style));
  assert.equal(style.overflow, false, JSON.stringify(style));
  assert.equal(style.casing, "none");
  assert.equal(style.radius, "12px");
  assert.equal(style.gradient, "none");
  assert.equal(style.edge, "1px");
  const light = (rgb) => {
    const weights = [0.2126, 0.7152, 0.0722];
    return rgb.match(/\d+/g).reduce((sum, value, index) => {
      const v = Number(value) / 255;
      return sum + weights[index] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    }, 0);
  };
  const [dark, bright] = [light(style.ink), light(style.fill)].sort((a, b) => a - b);
  assert.ok((bright + 0.05) / (dark + 0.05) >= 4.5, JSON.stringify(style));
  if (kind === "primary") {
    assert.equal(style.fill, "rgb(206, 57, 62)");
    assert.equal(style.ink, "rgb(255, 255, 255)");
  } else {
    assert.equal(kind, "outline");
    assert.ok(["rgb(25, 25, 47)", "rgb(250, 250, 255)"].includes(style.fill), JSON.stringify(style));
  }
}

export async function checkSelection(group) {
  const selected = group.locator('button[aria-pressed="true"]');
  await selected.waitFor();
  assert.equal(await group.locator(".ds-button--primary").count(), 0);
  assert.equal(await selected.evaluate((el) => getComputedStyle(el).backgroundColor), "rgb(90, 67, 196)");
  assert.ok(await selected.evaluate((el) => el.clientHeight >= 44 && el.scrollWidth <= el.clientWidth));
}
