import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { AccountForm } from "@/components/admin/forms";

export const metadata = { title: "Account" };

export default function AccountAdmin() {
  return (
    <div className="max-w-3xl">
      <PageHeaderStatic title="Account" text="Change the dashboard password. You stay signed in on this device." />
      <AccountForm />
    </div>
  );
}
