/** A template (unlike a layout) is re-created on every navigation, so each tab eases in. */
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
