import { signOut } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { requireOwner } from "@/lib/auth";

export default async function DashboardPage() {
  const { user } = await requireOwner();

  return (
    <main className="mx-auto max-w-xl space-y-4 p-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="text-muted-foreground">Signed in as {user.email}</p>
      <form action={signOut}>
        <Button type="submit" variant="outline">
          Sign out
        </Button>
      </form>
    </main>
  );
}
