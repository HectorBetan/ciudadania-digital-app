import { describe, expect, it } from "vitest";
import { isMauricioBuitrago } from "../src/lib/ova/mauricioGuide";

describe("Mauricio demo invitation name matching", () => {
  it.each(["Mauricio Buitrago", "MAURICIO BUITRAGO", "mauricio buitrago", "Mauricio.Buitrago", "mauricio-buitrago", "mauricio_buitrago", "Maurício Buitrago", "  mauricio   buitrago  ", "maurico buirago", "mauricio buitrgo", "maurcio buitago", "MauricioBuitrago", "mauricio buitrgao"])("recognizes %s", name => {
    expect(isMauricioBuitrago(name)).toBe(true);
  });
  it.each(["Mauricio", "Buitrago", "Juan Buitrago", "Mauricio Pérez", "María Buitrago", "mauricio buitrago invitado", "", "mauricio123", "mauricio buitrago de"])("does not select %s", name => {
    expect(isMauricioBuitrago(name)).toBe(false);
  });
  it.each(["Mauricio Esteban Buitrago Ropero", "Mauricio Esteban Buitrago", "Mauricio Buitrago Ropero", "MAURICIO.ESTEBAN-BUITRAGO_ROPERO", "Maurício Esteban Buitrago Ropero", "maurico esteban buitrago ropero"])("recognizes academic name %s", name => {
    expect(isMauricioBuitrago(name)).toBe(true);
  });
  it.each(["Mauricio Esteban", "Esteban Buitrago", "Mauricio Buitrago Ramírez", "Mauricio Esteban Pérez Ropero"])("rejects incomplete or different academic name %s", name => {
    expect(isMauricioBuitrago(name)).toBe(false);
  });
});
