import { redirect } from 'next/navigation'

// Root always redirects to /form.
// If the business hasn't configured yet, /form handles the empty state
// and points them to /setup.
export default function RootPage() {
  redirect('/form')
}
