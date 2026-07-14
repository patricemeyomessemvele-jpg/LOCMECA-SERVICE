import Header from "@/components/Header";

export default function DashboardLayout({ children }) {
  return (
    <div style={{ minHeight: "100vh" }}>
      <Header authenticated />
      <main style={{ maxWidth: 760, margin: "0 auto", padding: "32px 20px 60px" }}>{children}</main>
    </div>
  );
}
