import { PageHeader } from "@/components/common/page-header";
import { CardSkeletonGrid } from "@/components/common/loading-state";

export default function ProjectsLoading() {
  return (
    <div className="flex flex-col">
      <PageHeader
        title="Projects"
        description="Organize your video briefs and generated scripts."
      />
      <CardSkeletonGrid count={6} />
    </div>
  );
}
