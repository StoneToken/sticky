import Gio from "gi://Gio";
import GLib from "gi://GLib";

const srcResource = GLib.getenv("STICKY_SRC_RESOURCE");
const dataResource = GLib.getenv("STICKY_DATA_RESOURCE");
if (!srcResource || !dataResource) {
  throw new Error("Resource paths are not set");
}

imports.package.init({
  name: "sticky-notes-resource-test",
  version: "0.0.0-test",
  prefix: "/usr",
  libdir: "/usr/lib",
  datadir: "/usr/share",
});
pkg.initGettext();
pkg.initFormat();

Gio.resources_register(Gio.Resource.load(srcResource));
Gio.resources_register(Gio.Resource.load(dataResource));

const main = await import("resource:///com/vixalien/sticky/js/main.js");
if (typeof main.main !== "function") {
  throw new Error("The packaged main module did not export main()");
}

print("Packaged resource imports passed");
