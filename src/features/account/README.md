# My Account & Security

`AccountPage` replaces the Settings placeholder at `/settings`, the destination of the existing My Account navigation links. It uses the FleetOps shell and global account styles, read-only `DetailList`, cards, password inputs, badges, notices, confirmation dialog, and toast components.

Identity data is the Mark Jensen fixture from the supplied account HTML. Profile fields are read-only. `accountData.ts` implements the mockup's five password rules, exact confirmation matching, and required current-password validation. This frontend preview does not verify the current password against a server.

`ChangePasswordForm` provides independent visibility toggles, live rule indicators, linked validation feedback, and first-error focus. A valid submission clears all password fields and resets visibility. Password values stay in the form's transient state; they are never logged, sent, or persisted. Its `onValidated` callback receives no credentials.

Sign Out All Sessions opens a native confirmation dialog. Cancellation preserves the form. Confirmation clears it and shows preview feedback without revoking live tokens or navigating away. The mockup's empty session panel and orphaned TTL script are not presented as real session telemetry. Authentication API integration remains separate.
