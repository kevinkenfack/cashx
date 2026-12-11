# UI maintenance

- Update shared UI from the official shadcn default registry while React 18 and Tailwind 3 remain in use; newer registry styles require a separate framework migration.
- Preserve CashX wrappers, badge variants, hidden dialog scrollbars, and accessible menu titles during registry updates; application screens depend on these extensions.
- Keep the Recharts and resizable-panel dependency majors aligned with their shared adapters; upgrading a major without its adapter breaks existing consumers.
