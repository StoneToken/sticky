import GLib from "gi://GLib";

const modulePath = GLib.getenv("STICKY_SESSION_MODULE");
if (!modulePath) throw new Error("STICKY_SESSION_MODULE is not set");

const {
  restore_session_note_uuid,
  save_session_note_uuid,
  session_debug_flags,
  supports_session_save,
} = await import(`file://${modulePath}`);

const expectedUuid = "550e8400-e29b-41d4-a716-446655440000";
const state = new GLib.VariantDict(null);
save_session_note_uuid(state, expectedUuid);

const actualUuid = restore_session_note_uuid(state.end());
if (actualUuid !== expectedUuid) {
  throw new Error(`Expected ${expectedUuid}, got ${actualUuid}`);
}

const invalidState = new GLib.VariantDict(null);
invalidState.insert_value("note-uuid", GLib.Variant.new_int32(42));
if (restore_session_note_uuid(invalidState.end()) !== null) {
  throw new Error("A non-string note UUID must be ignored");
}

if (restore_session_note_uuid(null) !== null) {
  throw new Error("Missing window state must be ignored");
}

if (typeof supports_session_save() !== "boolean") {
  throw new Error("Session API detection must return a boolean");
}

const debugCases = [
  ["", "session-mgmt"],
  ["no-vsync", "no-vsync:session-mgmt"],
  ["help", "help:session-mgmt"],
  ["session-mgmt", "session-mgmt"],
  ["SESSION-MGMT", "SESSION-MGMT"],
  ["all", "all"],
  ["ALL:no-vsync", "ALL:no-vsync"],
  ["all:session-mgmt", "all:session-mgmt"],
  ["no-vsync,all", "no-vsync,all"],
];

for (const [debug, expected] of debugCases) {
  const actual = session_debug_flags(debug);
  if (actual !== expected) {
    throw new Error(
      `GDK_DEBUG ${JSON.stringify(debug)}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    );
  }
}

print("Session state helper tests passed");
