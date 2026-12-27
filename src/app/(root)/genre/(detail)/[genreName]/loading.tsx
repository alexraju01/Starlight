import FilteredView from '@/components/Navigation/FilteredView';
import GridSkeleton from '@/components/Skeletons/GridSkeleton';

/** While a filtered view loads; the rest of the genre page stays in place. */
export default function Loading() {
  return (
    <FilteredView>
      <GridSkeleton />
    </FilteredView>
  );
}
