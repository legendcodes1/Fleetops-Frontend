import { PagePlaceholder } from '../../components/PagePlaceholder'

export function AuthPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
      <div className="w-full max-w-md">
        <PagePlaceholder
          title="Sign in"
          description="Authentication behavior will follow the existing ASP.NET Core security model."
        />
      </div>
    </main>
  )
}
