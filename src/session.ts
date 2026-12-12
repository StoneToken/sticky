import GObject from "gi://GObject";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";

const NOTE_UUID_KEY = "note-uuid";
const STRING_VARIANT_TYPE = GLib.VariantType.new("s");

/**
 * GTK's session save/restore API was available in some development builds,
 * but is not present in every GTK version supported by Sticky Notes.
 *
 * Check both the property and the signals before opting in so older GTK
 * versions keep using the application's existing note restoration.
 */
export const supports_session_save = () =>
  GObject.Object.find_property.call(Gtk.Application, "support-save") !== null &&
  GObject.signal_lookup("restore-window", Gtk.Application.$gtype) !== 0 &&
  GObject.signal_lookup("save-state", Gtk.ApplicationWindow.$gtype) !== 0;

export const session_debug_flags = (debug: string) => {
  const flags = debug.split(/[\s:;,]+/).filter(Boolean);
  const normalized = flags.map((flag) => flag.toLowerCase());

  // In GDK's syntax, "all" enables every flag except those explicitly
  // listed. Respect both that form and an explicit session-mgmt exclusion.
  if (normalized.includes("all") || normalized.includes("session-mgmt")) {
    return debug;
  }

  flags.push("session-mgmt");
  return flags.join(":");
};

export const enable_session_save = () => {
  if (!supports_session_save()) return false;

  // GTK 4.23 hid the experimental Wayland protocol behind this opt-in.
  // Newer versions enable it themselves; older versions do not get an
  // unrecognized GDK_DEBUG value.
  if (Gtk.MAJOR_VERSION === 4 && Gtk.MINOR_VERSION === 23) {
    const debug = GLib.getenv("GDK_DEBUG") ?? "";
    const session_debug = session_debug_flags(debug);

    if (session_debug !== debug) {
      GLib.setenv("GDK_DEBUG", session_debug, true);
    }
  }

  return true;
};

export const save_session_note_uuid = (
  state: GLib.VariantDict,
  uuid: string,
) => {
  state.insert_value(NOTE_UUID_KEY, GLib.Variant.new_string(uuid));
};

export const restore_session_note_uuid = (state: GLib.Variant | null) => {
  if (!state) return null;

  const dict = new GLib.VariantDict(state);
  const uuid = dict.lookup_value(NOTE_UUID_KEY, STRING_VARIANT_TYPE);

  return uuid?.get_string()[0] ?? null;
};
