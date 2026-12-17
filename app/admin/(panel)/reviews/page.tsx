import { getContent } from "@/lib/repo/content";
import { sortByOrder } from "@/lib/format";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { ReviewsEditor } from "@/components/admin/editors";

export const metadata = { title: "Reviews" };

export default async function ReviewsAdmin() {
  const { reviews } = await getContent();
  return (
    <div className="max-w-3xl">
      <PageHeaderStatic title="Customer Reviews" text="Add, edit, hide or delete reviews. Only real reviews from customers should be published." />
      <ReviewsEditor reviews={sortByOrder(reviews)} />
    </div>
  );
}
