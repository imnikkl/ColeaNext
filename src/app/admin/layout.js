import { cookies } from "next/headers";
import "./admin.css";

export const metadata = {
  title: "Admin · lemnecolea",
};

export default async function AdminLayout({ children }) {
  const cookieStore = await cookies();
  const theme = cookieStore.get("lemne_theme")?.value === "dark" ? "dark" : "light";

  return (
    <div data-admin="" data-theme={theme}>
      {children}
    </div>
  );
}
