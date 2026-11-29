/**
 * @module web/app/login/page
 * @description Sign-in page. A flex container for the two columns `FormSwitch`
 * renders (the quote panel and the form cards).
 */
import FormSwitch from "../../components/FormSwitch";

export default function Login() {
  return (
    <main className="flex min-h-dvh font-sans text-ink">
      <FormSwitch />
    </main>
  );
}
