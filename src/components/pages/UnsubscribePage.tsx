import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useTranslation } from "react-i18next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { unsubscribeWaitlist } from "@/lib/waitlist.functions";
import { LLink } from "@/i18n/useLang";

export function UnsubscribePage() {
  const { t } = useTranslation();
  const { token } = useSearch({ strict: false }) as { token?: string };
  const fn = useServerFn(unsubscribeWaitlist);
  const m = useMutation({ mutationFn: (tk: string) => fn({ data: { token: tk } }) });
  const { mutate } = m;
  useEffect(() => { if (token) mutate(token); }, [token, mutate]);
  return (
    <AuthLayout title={t("unsubscribe.title")}>
      {!token || m.isError ? <p className="max-lg:text-pretty" role="alert">{t("unsubscribe.invalid")}</p>
        : m.isSuccess ? <p className="max-lg:text-pretty" role="status">{t("unsubscribe.done")}</p>
        : <p className="max-lg:text-pretty">{t("unsubscribe.pending")}</p>}
      <LLink page="home" className="mt-6 inline-block underline">{t("common.backHome")}</LLink>
    </AuthLayout>
  );
}
