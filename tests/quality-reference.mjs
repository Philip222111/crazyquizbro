import assert from "node:assert/strict";

// Chromium 156, 390 × 844, DE, trial balance 50, selected suit Ion.
export const walletReference =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAMCAYAAAADFL+5AAACzElEQVR4AbxTW0iTYRh+9m9znrXlIW1qaWqJeKKablMLFBFnakZCgRmB0E1XEdFlEN0WhNFF0UUQGHQgizIQC8UE08Cm5kLclpriAd15+93X+39Lll5IF+bH/3z/+7zfe/ofvl/ouHGRXb9gZG11J1hrbSU7U65jzRx6drpcz5rIbjToWKPBwJoMFcyoO07Qbg89netLmXETyoiXsXp9ENXHtCwtuZgJi6tOdH2axcDoGgZNdoxaPPjG4YbJ4sYY2eNWD8atLoxZHTD/FAn+7WGjc5sP5k3wEvdi0haEbd6P1AQBgnlqCf517Ppi1FEh0ABOt4/M0CPIAJUyxP+n5RMBYWuDGm0E2htjuTs1KRKalEik7YtCmFLOfTQ01HEqyOUyzrPSY6AKExAbreR865acELHVFeIkgyD+pX9akhyJagFul58HFRxRQyYTUF+VjvyceO5rMWbhZFkKSosSOT9VlQGpSVtzDsXsQUtdJm5dPYqacg0aqjNwrb0Q+5MjcelsLqRYLeUpFMHhQUsQRRqDDDlpUVEcjuUVkS5hgDzA96lVXGnNg90p0lfKIZPyGHBAE4OsjDge0//lF841HEL/8Dwun5di/VBQsfVAAN19Mxj7sYKS/ETkZccjMy0G6ngVBF4IfFFb/gbFw+FmKMgOx8iklzuL8vai9/McoqMUsMzYwaj56x4LhkYX8eqDhceMmJZpMBkKD6vxsHMCK2s+OJ1+xESFobZSg7kFF5ykqHXGAbdHRHpKNAJSIZ4NCBs21UZXnwt3Otfg/XMvX76fxpteG+4/GcfsgpunOEiNj4NzWLUHg/xiALc7vuLRs0kMm5YwQErcvDeCF93TeP5uGm8pv2dgFncfm/Dg6QTHhupSQUH6FSRDwjop7/JIo0gMCFlBvtO7UkEKJKjCIdvpyv9YT6mg+zBktkGTKCAhTrGryD0YjxKdHr8BAAD//72UbW4AAAAGSURBVAMATW1MiVe7iHAAAAAASUVORK5CYII=";
export const purchaseReference =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAMCAYAAAADFL+5AAACRklEQVR4AbxTS2sTURT+5s4kk4QkbdKkTYpNaxTFB4imG3VVq7axoBJirTulCMVfIroWfCDFSgUp0RrFx0JdVDeKrz+giEqadFIT807m4T0XgpS6bHPh3HO+8517vjOXuWxPJGbNHjlhvTmV6KiR5t7IsMXOhbqwr16BK6d11EhzKuQFG3HbAMtCxxfXJG3mV6TN11YUSHb7Oh3SZpQlUlJVCoVJNn4rsizidRvjR8jaBMVkbfwf35sYR++ZOCRFhj0chi3UB9nXDVq8G+CfiMMfH0MgmYDv6Cj6L80geDaJQOK08O4D++E7fgyh6Qvo4bWunTsQ5LXhmYvwj48hOJlE9+gIglOT6Dk5gdD0eXgPHaT+sAUDMMsa9Nx3MKcLjm1RoeEdjgleDED/gOxxc3IrHNuj0PN5KB4P1MgA6l+/QR2MiLxRKsHeH4ZRLkMdGoRZqULxeuDavQvqwBYu4IA7FoPZbIqYFLoOx2C0GBoFBjrvjA7B4nz7xsUAq0+fQ0stInPtBnJz81hJPcTy7BwyN2+j/PkLiKd8Pv0EWc43Mxlkrt/CykIK2mIaPy5fQeHla0hM5vFVaAsPUFx6S/rQfxdh7wuj/P6jwNqjx1h99oLXvxJYDEATmdWq+DKDe7NWE1NSzmrpsBoNwZn1OgSnG/8w5ao1NH7+QvbOXcFTHfUkhcLSO+TupykUZhT/iJswa3WBWcXYoCfIn5Wl66Lpms00YbVaa1JtQNrsQ7XZxh33n2oG2Hy2iJLTAbXDRpr3lkv4CwAA//9kIW4nAAAABklEQVQDANssavK6wfpvAAAAAElFTkSuQmCC";

// Downsample rendered pixels in the browser so this suite needs no native PNG dependency.
export async function verifyImage(target, baseline) {
  const page = target.page();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.mouse.move(0, 0);
  const bytes = await target.screenshot({
    animations: "disabled",
    caret: "hide",
  });
  const measured = await page.evaluate(
    async ({ url, reference }) => {
      const canvas = document.createElement("canvas");
      canvas.width = 32;
      canvas.height = 12;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.imageSmoothingQuality = "high";
      async function sample(src) {
        const image = new Image();
        image.src = src;
        await image.decode();
        ctx.clearRect(0, 0, 32, 12);
        ctx.drawImage(image, 0, 0, 32, 12);
        return ctx.getImageData(0, 0, 32, 12).data;
      }
      const current = await sample(url);
      const expected = await sample(reference);
      let difference = 0,
        changed = 0;
      for (let i = 0; i < current.length; i += 4) {
        const delta =
          (Math.abs(current[i] - expected[i]) +
            Math.abs(current[i + 1] - expected[i + 1]) +
            Math.abs(current[i + 2] - expected[i + 2])) /
          3;
        difference += delta;
        if (delta > 30) changed++;
      }
      return { mean: difference / 384, changed: changed / 384 };
    },
    {
      url: "data:image/png;base64," + bytes.toString("base64"),
      reference: baseline,
    },
  );
  assert.ok(
    measured.mean < 6 && measured.changed < 0.06,
    "Image difference " + JSON.stringify(measured),
  );
}

export async function assertUncovered(target) {
  const hit = await target.evaluate((el) => {
    const { left, right, top, bottom } = el.getBoundingClientRect();
    return [left + 12, (left + right) / 2, right - 12].every((x) =>
      [top + 8, (top + bottom) / 2, bottom - 8].every((y) =>
        el.contains(document.elementFromPoint(x, y)),
      ),
    );
  });
  assert.ok(hit, "Covered or off-screen control: " + String(target));
}
