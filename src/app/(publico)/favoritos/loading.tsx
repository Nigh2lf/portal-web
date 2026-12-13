import { Container } from "@/components/layout/container";
import { PageHeaderSkeleton } from "@/components/layout/skeletons";
import { PropertyListSkeleton } from "@/features/properties/components/property-card-skeleton";

export default function LoadingFavorites() {
  return (
    <div aria-busy="true" aria-label="Carregando favoritos">
      <PageHeaderSkeleton compact />
      <Container className="py-8">
        <PropertyListSkeleton quantity={6} />
      </Container>
    </div>
  );
}
