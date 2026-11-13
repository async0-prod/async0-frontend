import Link from "next/link";
import UserAuth from "./user-auth";
import ToggleTheme from "./toggle-theme";

export function Navbar() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center px-4 py-6 md:px-8 lg:py-8">
      <Link href="/" className="text-xl font-bold">
        async0
      </Link>

      <div className="ml-auto flex items-center gap-1">
        <ToggleTheme />
        <UserAuth />
      </div>
    </header>
  );
}
