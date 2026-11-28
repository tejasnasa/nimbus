/**
 * @module web/tests/unit/lib/docResync
 * @description What a tab sends back after a (re)join: nothing when the server
 * already has everything (deletes included), the edits made while offline, the
 * edits an API restart lost, and the range a server stuck on pending items is
 * waiting for.
 */
import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { missingFromServer } from "../../../lib/docResync";

/** A doc's full state as one update. */
function stateOf(doc: Y.Doc): Uint8Array {
  return Y.encodeStateAsUpdate(doc);
}

function textOf(doc: Y.Doc): string {
  return doc.getText("t").toString();
}

/** A server copy and a tab, both holding `text`. */
function inSync(text: string) {
  const server = new Y.Doc();
  server.getText("t").insert(0, text);
  const tab = new Y.Doc();
  Y.applyUpdate(tab, stateOf(server));
  return { server, tab };
}

describe("missingFromServer", () => {
  it("sends nothing when the server already has everything", () => {
    const { server, tab } = inSync("hello");

    expect(missingFromServer(tab, stateOf(server))).toBeNull();
  });

  it("sends nothing for deletes the server already has", () => {
    const { server, tab } = inSync("hello world");
    tab.getText("t").delete(5, 6);
    Y.applyUpdate(server, stateOf(tab));

    expect(missingFromServer(tab, stateOf(server))).toBeNull();
  });

  it("sends nothing for a fresh tab joining for the first time", () => {
    const server = new Y.Doc();
    server.getText("t").insert(0, "hello");
    const tab = new Y.Doc();
    const state = stateOf(server);
    Y.applyUpdate(tab, state);

    expect(missingFromServer(tab, state)).toBeNull();
  });

  it("sends the edits made while the socket was down", () => {
    const { server, tab } = inSync("hello ");
    tab.getText("t").insert(6, "offline");

    const update = missingFromServer(tab, stateOf(server));
    expect(update).not.toBeNull();
    Y.applyUpdate(server, update!);
    expect(textOf(server)).toBe("hello offline");
  });

  it("sends deletes made while the socket was down", () => {
    const { server, tab } = inSync("hello world");
    tab.getText("t").delete(5, 6);

    const update = missingFromServer(tab, stateOf(server));
    expect(update).not.toBeNull();
    Y.applyUpdate(server, update!);
    expect(textOf(server)).toBe("hello");
  });

  it("restores edits a restarted server never snapshotted", () => {
    const { server: snapshot, tab } = inSync("saved ");
    tab.getText("t").insert(6, "unsaved");
    // The restarted process loads the older snapshot, not the tab's latest edit.
    const restarted = new Y.Doc();
    Y.applyUpdate(restarted, stateOf(snapshot));

    const update = missingFromServer(tab, stateOf(restarted));
    Y.applyUpdate(restarted, update!);
    expect(textOf(restarted)).toBe("saved unsaved");
  });

  it("fills the gap a server stuck on pending items is waiting for", () => {
    const { server, tab } = inSync("hello ");
    // The tab's first offline edit never reached the server...
    tab.getText("t").insert(6, "OFFLINE ");
    // ...but a later one did, so the server holds it as pending.
    const before = Y.encodeStateVector(tab);
    tab.getText("t").insert(14, "after");
    Y.applyUpdate(server, Y.encodeStateAsUpdate(tab, before));
    expect(textOf(server)).toBe("hello ");

    const update = missingFromServer(tab, stateOf(server));
    expect(update).not.toBeNull();
    Y.applyUpdate(server, update!);
    expect(textOf(server)).toBe("hello OFFLINE after");
  });
});
