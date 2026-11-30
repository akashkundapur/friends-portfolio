import Link from "next/link";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center p-8 text-center">
      <Link href="/login" className="underline">
        Owner login
      </Link>
    </main>
  );
}
