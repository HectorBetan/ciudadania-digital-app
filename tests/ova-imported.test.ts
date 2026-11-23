import { expect, it } from "vitest";
import { approvedExternalUrl, importedActivities, interland } from "../src/lib/ova/importedActivities";
it("uses six distinct approved resources plus a separate final invitation", () => {
  expect(importedActivities.map(a => a.missionId)).toEqual(["S01", "S02", "S03", "S04", "S05", "S06"]);
  for (const resource of [...importedActivities, interland]) expect(approvedExternalUrl(resource.url)).toBe(resource.url);
  for (const url of ["javascript:alert(1)", "http://wordwall.net", "https://user:secret@wordwall.net/es/resource/71194342/el-respeto-y-las-redes", "https://wordwall.net.evil.test/", "file:///tmp/test", importedActivities[0].url + "?name=Student"]) expect(() => approvedExternalUrl(url)).toThrow();
});
