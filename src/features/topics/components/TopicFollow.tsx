"use client";
import { ActivitySpinner } from "@/shared/components/ui/LoadingIndicator";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { useTopicSubscriptionToggle } from "@/features/topic-subscriptions/hooks/useTopicSubscriptionToggle";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
export function TopicFollow({ id }: { id: string }) {
  const loggedIn = useAuthStore((s) => s.isAuthenticated);
  const toggle = useTopicSubscriptionToggle();
  const t = useTranslations("topicsPage");
  const pending = toggle.isPending(id);
  const following = toggle.isSubscribed(id);
  return (
    <div>
      {loggedIn ? (
        <button className="topic-follow" aria-pressed={following} disabled={pending}
          onClick={() => void toggle.toggle(id)} type="button">
          {pending ? <ActivitySpinner className="mr-2" /> : null}{pending ? t("followProcessing") : following ? t("following") : t("followTopic")}
        </button>
      ) : (
        <Link
          className="topic-follow"
          href="/login"
        >
          {t("followTopic")}
        </Link>
      )}
      {toggle.errorFor(id) ? (
        <p role="alert" className="mt-2 text-sm text-error">
          {toggle.errorFor(id)}
        </p>
      ) : null}
    </div>
  );
}
