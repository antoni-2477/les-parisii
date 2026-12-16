import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useTranslation } from "react-i18next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { confirmWaitlist } from "@/lib/waitlist.functions";
import { LLink } from "@/i18n/useLang";

export function WaitlistConfirmationPage() {
  const { t } = useTranslation();
  const { token } = useSearch({ strict: false }) as { token?: string };
  const fn = useServerFn(confirmWaitlist);
  const m = useMutation({ mutationFn: (value: string) => fn({ data: { token: value } }) });
  const { mutate } = m;
  useEffect(() => { if (token) mutate(token); }, [token, mutate]);
  const invalid = !token || m.isError || (m.isSuccess && !m.data.confirmed);
  return (
    <AuthLayout title={t("waitlistConfirmation.title")}>
      {invalid ? <p className="max-lg:text-pretty" role="alert">{t("waitlistConfirmation.invalid")}</p>
        : m.isSuccess ? <p className="max-lg:text-pretty" role="status">{t("waitlistConfirmation.done")}</p>
        : <p className="max-lg:text-pretty">{t("waitlistConfirmation.pending")}</p>}
      <LLink page="home" className="mt-6 inline-block underline">{t("common.backHome")}</LLink>
    </AuthLayout>
  );
}
