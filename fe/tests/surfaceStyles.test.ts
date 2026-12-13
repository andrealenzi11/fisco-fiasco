import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { alpha, createTheme } from "@mui/material/styles";

import { getDataSurfaceStyles } from "../src/components/output/surfaceStyles.ts";
import { darkTheme, lightTheme } from "../src/theme/theme.ts";

describe("getDataSurfaceStyles", () => {
  test("uses MUI grey tones in light mode", () => {
    const theme = createTheme({ palette: { mode: "light" } });
    const styles = getDataSurfaceStyles(theme);

    assert.equal(styles.surfaceBg, theme.palette.grey[200]);
    assert.equal(styles.surfaceAltBg, "#ECEFF1");
    assert.equal(styles.surfaceBorder, theme.palette.grey[400]);
    assert.equal(styles.surfaceHoverBg, theme.palette.grey[300]);
  });

  test("uses dark surfaces in dark mode", () => {
    const theme = createTheme({ palette: { mode: "dark" } });
    const styles = getDataSurfaceStyles(theme);

    assert.equal(styles.surfaceBg, "#232323");
    assert.equal(styles.surfaceAltBg, "#2C2C2C");
    assert.equal(styles.surfaceBorder, theme.palette.grey[700]);
    assert.match(styles.surfaceHoverBg, /^rgba\(255, 255, 255, 0\.1\)$/);
  });

  test("returns different styles for light and dark app themes", () => {
    assert.notDeepEqual(
      getDataSurfaceStyles(lightTheme),
      getDataSurfaceStyles(darkTheme),
    );
  });
});

describe("app themes", () => {
  test("have the expected palette modes", () => {
    assert.equal(lightTheme.palette.mode, "light");
    assert.equal(darkTheme.palette.mode, "dark");
  });

  test("share the same primary colour family and typography", () => {
    assert.equal(darkTheme.palette.primary.main, "#4682B4");
    assert.equal(
      lightTheme.typography.fontFamily,
      darkTheme.typography.fontFamily,
    );
  });
});

describe("app themes", () => {
  test("every palette color can be parsed by MUI color helpers", () => {
    for (const theme of [darkTheme, lightTheme]) {
      for (const color of [
        theme.palette.primary.main,
        theme.palette.secondary.main,
        theme.palette.background.default,
        theme.palette.background.paper,
      ]) {
        assert.doesNotThrow(() => alpha(color, 0.5), color);
      }
    }
  });
});
