import Problem from "./_components/problem";

export default async function SingleProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div data-ide className="flex min-h-0 flex-1 flex-col">
      <Problem key={slug} slug={slug} />
    </div>
  );
}
