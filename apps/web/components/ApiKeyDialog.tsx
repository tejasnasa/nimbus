"use client";

/**
 * @module web/components/ApiKeyDialog
 * @description Add-or-replace-key modal for a workspace. Controlled — opened by
 * the parent (the disabled composer, the workspace AI tab) and rendered via the
 * portal'd, a11y-aware {@link AlertDialog} in controlled mode.
 *
 * The plaintext key is held only in RHF state. The dialog clears it on
 * submit success and on close so a stale value never lingers in memory.
 *
 * @important Backdrop and Escape call `onOpenChange(false)`, but the dialog
 *            only calls that after the key has been cleared. A request that
 *            is still in flight is **not** cancelled by closing — the
 *            background save continues, and the success/error state is
 *            reflected through `useAiCredentials`'s own refresh.
 */
import AlertDialog from "@nimbus/ui/AlertDialog";
import Button from "@nimbus/ui/Button";
import Input from "@nimbus/ui/Input";
import Spinner from "@nimbus/ui/Spinner";
import Select, { type SelectOption } from "@nimbus/ui/Select";
import { AI_PROVIDERS, type AiProviderId } from "@nimbus/types";
import { useCallback, useEffect } from "react";
import { useAddApiKeyForm } from "../hooks/useAddApiKeyForm";
import { BOXED_INPUT } from "../lib/boxedField";

type Props = {
  /** Whether the dialog is open. */
  open: boolean;
  /** Called with the next open state when the dialog wants to close. */
  onOpenChange: (open: boolean) => void;
  /**
   * The actual save call. The dialog does not own network code; the parent
   * (typically the workspace AI tab) wires `useWorkspaceAiCredentials.save`
   * here so tests can swap a stub. A success may carry `warnings` about kinds
   * of model the key could not be verified for; the parent decides how to show
   * them.
   */
  onSave: (values: {
    providerId: AiProviderId;
    apiKey: string;
    label?: string;
  }) => Promise<
    { ok: true; warnings?: string[] } | { ok: false; message: string }
  >;
  /**
   * Optional hint to pre-select a provider. Useful when the dialog was
   * opened from a credentialed provider's row in the panel — but the user
   * is always free to switch.
   */
  initialProvider?: AiProviderId;
};

/**
 * Add-or-replace-key modal.
 *
 * @param props.open - Whether the dialog is visible.
 * @param props.onOpenChange - Called with `false` when the user wants to
 *                              close. The dialog clears its key before
 *                              forwarding.
 * @param props.onSave - The actual save call. Resolves to a discriminated
 *                        result; on success, the key is cleared from state.
 */
export default function ApiKeyDialog({
  open,
  onOpenChange,
  onSave,
  initialProvider,
}: Props) {
  const {
    register,
    watch,
    setValue,
    firstError,
    isSubmitting,
    onSubmit,
    reset,
  } = useAddApiKeyForm();

  /** Closes the dialog and clears the key from state. */
  const handleClose = useCallback(() => {
    reset();
    onOpenChange(false);
  }, [reset, onOpenChange]);

  /**
   * Apply the parent's `initialProvider` hint the first time the dialog
   * mounts in the open state, and on every subsequent change (the panel's
   * "Replace" affordance switches the value between rows). The hook seeds
   * `providerId` from its own defaults, so this only matters when the parent
   * asked for a specific provider.
   */
  useEffect(() => {
    if (!initialProvider) return;
    setValue("providerId", initialProvider, {
      shouldDirty: false,
      shouldValidate: false,
    });
    // `setValue` is stable across renders so it does not need to be a dep.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProvider]);

  return (
    <AlertDialog open={open} onOpenChange={handleClose}>
      <form
        aria-label="add-api-key-form"
        aria-busy={isSubmitting || undefined}
        className="dialog sheet relative z-50 w-[min(480px,calc(100vw-32px))]"
        onSubmit={(e) => {
          e.preventDefault();
          void onSubmit(onSave);
        }}
      >
        <div className="dialog-head">
          <div>
            <p className="label caps">AI · bring your own key</p>
            <h3 className="h3">
              Add API <em>key</em>
            </h3>
          </div>
        </div>
        <p className="text-sm text-(--ink-soft)">
          Every member of this workspace will spend this key. It is encrypted
          at rest.
        </p>

        <Select
          id="api-key-provider"
          name="providerId"
          label="Provider"
          value={watch("providerId") ?? "openai"}
          onChange={(next) =>
            setValue("providerId", next as AiProviderId, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          options={Object.values(AI_PROVIDERS).map<SelectOption>((p) => ({
            value: p.id,
            label: p.label,
          }))}
          placeholder="Choose a provider"
          triggerClassName="mb-0"
        />

        <div className="field">
          <label htmlFor="api-key-input">API key</label>
          <Input
            id="api-key-input"
            type="password"
            autoComplete="off"
            data-testid="api-key-input"
            placeholder="sk-…"
            className={`${BOXED_INPUT} font-mono`}
            {...register("apiKey")}
          />
          <span className="hint">
            Sealed for this workspace only. It is checked with the provider
            before it is saved.
          </span>
        </div>

        <div className="field">
          <label htmlFor="api-key-label">Label (optional)</label>
          <Input
            id="api-key-label"
            data-testid="api-key-label"
            placeholder="My key"
            className={BOXED_INPUT}
            {...register("label")}
          />
        </div>

        {isSubmitting && (
          <div role="status" className="note flex items-center gap-3">
            <Spinner size={18} />
            Checking the key with the provider…
          </div>
        )}

        {firstError && (
          <p role="alert" className="note bad" data-testid="api-key-error">
            {firstError}
          </p>
        )}

        <div className="dialog-foot">
          <button
            type="button"
            data-alert-dialog-close
            data-testid="api-key-cancel"
            onClick={handleClose}
            className="btn"
          >
            Cancel
          </button>
          <Button
            type="submit"
            size="sm"
            loading={isSubmitting}
            data-testid="api-key-save"
            className="!h-10.5 px-4.5"
          >
            Save
          </Button>
        </div>
        <button
          type="button"
          aria-label="Close"
          data-alert-dialog-close
          className="icon-btn absolute top-4 right-4"
          onClick={handleClose}
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </form>
    </AlertDialog>
  );
}
