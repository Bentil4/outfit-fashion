# Contrast table

Every text and UI-boundary colour pair used by the base components, with the WCAG 2.1 ratio computed from `src/styles/tokens.css`. `src/styles/contrast.spec.ts` recomputes each pair and fails if one drops below its minimum, so update both together.

Thresholds: 4.5:1 for text, 3:1 for large text and UI boundaries.

| Pair                             | Foreground                   | Background                          | Ratio | Minimum |
| -------------------------------- | ---------------------------- | ----------------------------------- | ----- | ------- |
| Body text                        | on-surface `#1f1b18`         | background `#fff8f5`                | 16.28 | 4.5:1   |
| Secondary text                   | on-surface-variant `#55433c` | background `#fff8f5`                | 8.87  | 4.5:1   |
| Secondary text on container-high | on-surface-variant `#55433c` | surface-container-high `#f0e6e1`    | 7.59  | 4.5:1   |
| Link on cream                    | primary `#994522`            | background `#fff8f5`                | 6.19  | 4.5:1   |
| Primary button                   | on-primary `#ffffff`         | primary `#994522`                   | 6.50  | 4.5:1   |
| Primary button hover             | on-primary `#ffffff`         | primary-hover `#7b2f0d`             | 9.31  | 4.5:1   |
| WhatsApp button                  | on-tertiary `#ffffff`        | tertiary `#2c6947`                  | 6.52  | 4.5:1   |
| WhatsApp button hover            | on-tertiary `#ffffff`        | on-tertiary-fixed-variant `#0f5131` | 9.37  | 4.5:1   |
| Destructive button               | on-error `#ffffff`           | error `#ba1a1a`                     | 6.46  | 4.5:1   |
| Destructive button hover         | on-error `#ffffff`           | on-error-container `#93000a`        | 9.35  | 4.5:1   |
| Secondary button                 | on-surface `#1f1b18`         | background `#fff8f5`                | 16.28 | 4.5:1   |
| Secondary button hover           | on-surface `#1f1b18`         | surface-container `#f6ece7`         | 14.71 | 4.5:1   |
| Error banner                     | on-error-container `#93000a` | error-container `#ffdad6`           | 7.24  | 4.5:1   |
| Notice banner                    | on-secondary-fixed `#281900` | secondary-fixed `#ffdeae`           | 13.27 | 4.5:1   |
| Inline error text                | error `#ba1a1a`              | background `#fff8f5`                | 6.15  | 4.5:1   |
| Inline error text on white       | error `#ba1a1a`              | surface-container-lowest `#ffffff`  | 6.46  | 4.5:1   |
| Input text                       | on-surface `#1f1b18`         | surface-container-lowest `#ffffff`  | 17.10 | 4.5:1   |
| Placeholder and hint on white    | on-surface-variant `#55433c` | surface-container-lowest `#ffffff`  | 9.32  | 4.5:1   |
| Money prefix                     | on-surface `#1f1b18`         | surface-container-low `#fbf2ec`     | 15.48 | 4.5:1   |
| Tooltip                          | background `#fff8f5`         | on-surface `#1f1b18`                | 16.28 | 4.5:1   |
| Input border on white            | outline `#88726b`            | surface-container-lowest `#ffffff`  | 4.50  | 3:1     |
| Input border on cream            | outline `#88726b`            | background `#fff8f5`                | 4.29  | 3:1     |
| Focus ring on cream              | focus-ring `#994522`         | background `#fff8f5`                | 6.19  | 3:1     |
| Focus ring on dark               | focus-ring-on-dark `#ffb59a` | inverse-surface `#342f2c`           | 7.76  | 3:1     |

## Colours that are barred from use

| Colour                       | Rule                                                                 | Evidence                                           |
| ---------------------------- | -------------------------------------------------------------------- | -------------------------------------------------- |
| outline `#88726b`            | Borders and icons only, never text, placeholders or helper copy      | 4.29 to 4.50 against the page, fails 4.5:1 as text |
| outline-variant `#dbc1b8`    | Decorative edges and dividers only, never a control boundary or text | 1.62 against cream                                 |
| primary-container `#b85d38`  | Large decorative fills only, never behind small text                 | white on it is 4.51, a bare pass                   |
| tertiary-container `#46835e` | Defined, used by no component                                        | white on it is 4.498, below 4.5                    |

`src/styles/theme.spec.ts` scans the source for `text-outline` and `color: var(--outline...)`, and for any use of `tertiary-container`.

## Composed states

Disabled buttons drop to 60% opacity, so the label and fill are blended with the page before the ratio is taken.

| State                                 | Composed ratio         | Treatment                                                                                                                               |
| ------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Disabled primary button               | 2.79                   | Inactive controls are exempt from WCAG 1.4.3. The reason is adjacent text at 8.87:1 and the button stays focusable with `aria-disabled` |
| Disabled WhatsApp button              | 2.75                   | Same treatment                                                                                                                          |
| Placeholder on the white input        | 9.32                   | Placeholder uses on-surface-variant, never outline                                                                                      |
| Error banner text and border          | 7.24 text, 6.15 border | Icon plus text, never colour alone                                                                                                      |
| WhatsApp button fill against the page | above 3:1              | Boundary requirement met by the fill itself                                                                                             |
