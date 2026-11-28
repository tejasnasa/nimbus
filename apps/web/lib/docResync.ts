/**
 * @module web/lib/docResync
 * @description Works out what a tab's Yjs document has that the server's copy
 * lacks, so a (re)join can send it back. Without this, edits made while the
 * socket was down (their emits reach the new socket before `doc:join` and are
 * refused) or applied by an API process that restarted before snapshotting are
 * missing on the server for good, and every later edit from the tab depends on
 * them, so the server holds those back as pending too.
 *
 * @important The server's state vector is read from its `doc:state` with
 *            `encodeStateVectorFromUpdate`, which stops counting a client at its
 *            first gap. A server already holding pending items therefore asks
 *            for the missing range again, and this heals it.
 *
 * @important Returns `null` when the server is missing nothing, checked by
 *            applying the difference to a copy of the server's state. The
 *            difference always carries the tab's whole delete set, so sending it
 *            unconditionally would make every join relay and re-save the
 *            document for no change.
 */
import * as Y from "yjs";

/**
 * The update that brings the server's copy up to the tab's, if it needs one.
 *
 * @param doc - The tab's document, after the server's state has been applied.
 * @param serverState - The full update the server sent in `doc:state`.
 * @returns An update to send as `doc:update`, or `null` when the server is
 *          missing nothing.
 */
export function missingFromServer(
  doc: Y.Doc,
  serverState: Uint8Array,
): Uint8Array | null {
  const diff = Y.encodeStateAsUpdate(
    doc,
    Y.encodeStateVectorFromUpdate(serverState),
  );

  const server = new Y.Doc();
  try {
    Y.applyUpdate(server, serverState);
    let changed = false;
    server.on("update", () => {
      changed = true;
    });
    Y.applyUpdate(server, diff);
    return changed ? diff : null;
  } finally {
    server.destroy();
  }
}
